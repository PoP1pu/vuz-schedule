import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { Lesson, User } from '../database/models';
import { JournalService } from '../journal/journal.service';
import { WorkloadService } from '../workload/workload.service';
import { LessonDto } from './lesson.dto';
import { toMinutes } from './time';

@Injectable()
export class ScheduleService {
  constructor(
    private readonly db: DatabaseService,
    private readonly workload: WorkloadService,
    private readonly journal: JournalService,
  ) {}

  /** Каждая роль получает только «своё» расписание */
  findFor(user: User, scope?: string) {
    const { lessons } = this.db.data;
    let result = lessons;
    if (user.role === 'student') {
      result = lessons.filter((l) => l.groupId === user.groupId);
    } else if (user.role === 'teacher') {
      const own = lessons.filter((l) => l.teacherId === user.id);
      const groups = new Set(own.map((l) => l.groupId));
      result = scope === 'groups' ? lessons.filter((l) => groups.has(l.groupId)) : own;
    }
    return result
      .map((l) => this.withNames(l))
      .sort((a, b) => (a.date + a.startTime).localeCompare(b.date + b.startTime));
  }

  create(dto: LessonDto, admin: User) {
    const lesson: Lesson = { id: this.db.newId(), ...dto };
    this.validate(lesson);
    this.db.data.lessons.push(lesson);
    this.journal.add(admin, `Создано занятие: ${this.describe(lesson)}`);
    this.db.save();
    return this.withNames(lesson);
  }

  update(id: string, dto: LessonDto, admin: User) {
    const current = this.find(id);
    const updated: Lesson = { id, ...dto };
    this.validate(updated);
    Object.assign(current, updated);
    this.journal.add(admin, `Изменено занятие: ${this.describe(current)}`);
    this.db.save();
    return this.withNames(current);
  }

  remove(id: string, admin: User): void {
    const lesson = this.find(id);
    this.db.data.lessons = this.db.data.lessons.filter((l) => l.id !== id);
    // Нерассмотренные заявки на удалённое занятие отклоняются
    for (const request of this.db.data.requests) {
      if (request.lessonId === id && request.status === 'pending') request.status = 'rejected';
    }
    this.journal.add(admin, `Удалено занятие: ${this.describe(lesson)}`);
    this.db.save();
  }

  find(id: string): Lesson {
    const lesson = this.db.data.lessons.find((l) => l.id === id);
    if (!lesson) throw new NotFoundException('Занятие не найдено');
    return lesson;
  }

  /** Все проверки перед сохранением: ссылки, время, накладки, лимит часов */
  validate(lesson: Lesson): void {
    const { users, groups, lessons } = this.db.data;
    if (!users.some((u) => u.id === lesson.teacherId && u.role === 'teacher')) {
      throw new BadRequestException('Преподаватель не найден');
    }
    if (!groups.some((g) => g.id === lesson.groupId)) {
      throw new BadRequestException('Группа не найдена');
    }
    const start = toMinutes(lesson.startTime);
    const end = toMinutes(lesson.endTime);
    if (end <= start) throw new BadRequestException('Время окончания должно быть позже начала');

    for (const other of lessons) {
      if (other.id === lesson.id || other.date !== lesson.date) continue;
      if (start >= toMinutes(other.endTime) || end <= toMinutes(other.startTime)) continue;
      const busy =
        other.teacherId === lesson.teacherId ? 'преподаватель' :
        other.groupId === lesson.groupId ? 'группа' :
        other.room.toLowerCase() === lesson.room.toLowerCase() ? 'аудитория' : null;
      if (busy) throw new ConflictException(`Накладка: ${busy} уже занят(а) в это время`);
    }
    this.workload.assertWithinLimit(lesson);
  }

  describe(lesson: Lesson): string {
    const { groupName } = this.withNames(lesson);
    return `${lesson.discipline}, ${groupName}, ${lesson.date} ${lesson.startTime}–${lesson.endTime}`;
  }

  private withNames(lesson: Lesson) {
    return {
      ...lesson,
      teacherName: this.db.data.users.find((u) => u.id === lesson.teacherId)?.fullName ?? '—',
      groupName: this.db.data.groups.find((g) => g.id === lesson.groupId)?.name ?? '—',
    };
  }
}
