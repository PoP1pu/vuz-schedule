import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { Lesson, User } from '../database/models';
import { JournalService } from '../journal/journal.service';
import { ScheduleService } from '../schedule/schedule.service';
import { toMinutes, toTime } from '../schedule/time';
import { CreateRequestDto, ReviewRequestDto } from './dto';

@Injectable()
export class RequestsService {
  constructor(
    private readonly db: DatabaseService,
    private readonly schedule: ScheduleService,
    private readonly journal: JournalService,
  ) {}

  findFor(user: User) {
    return this.db.data.requests
      .filter((r) => user.role === 'admin' || r.teacherId === user.id)
      .map((r) => ({
        ...r,
        teacherName: this.db.data.users.find((u) => u.id === r.teacherId)?.fullName ?? '—',
      }));
  }

  create(dto: CreateRequestDto, teacher: User) {
    const lesson = this.schedule.find(dto.lessonId);
    if (lesson.teacherId !== teacher.id) throw new ForbiddenException('Это не ваше занятие');
    if (this.db.data.requests.some((r) => r.lessonId === lesson.id && r.status === 'pending')) {
      throw new ConflictException('По этому занятию уже есть заявка на рассмотрении');
    }
    const request = {
      id: this.db.newId(),
      ...dto,
      lessonInfo: this.schedule.describe(lesson),
      teacherId: teacher.id,
      status: 'pending' as const,
    };
    this.db.data.requests.unshift(request);
    this.db.save();
    return request;
  }

  review(id: string, { status }: ReviewRequestDto, admin: User) {
    const request = this.db.data.requests.find((r) => r.id === id);
    if (!request) throw new NotFoundException('Заявка не найдена');
    if (request.status !== 'pending') throw new BadRequestException('Заявка уже рассмотрена');

    if (status === 'approved') {
      // Переносим занятие, сохраняя его длительность
      const lesson = this.schedule.find(request.lessonId);
      const duration = toMinutes(lesson.endTime) - toMinutes(lesson.startTime);
      const end = toMinutes(request.proposedTime) + duration;
      if (end >= 24 * 60) throw new BadRequestException('Занятие не помещается в выбранный день');
      const moved: Lesson = {
        ...lesson,
        date: request.proposedDate,
        startTime: request.proposedTime,
        endTime: toTime(end),
      };
      this.schedule.validate(moved);
      Object.assign(lesson, moved);
    }
    request.status = status;
    const verb = status === 'approved' ? 'Одобрена' : 'Отклонена';
    this.journal.add(admin, `${verb} заявка: ${request.lessonInfo}`);
    this.db.save();
    return request;
  }
}
