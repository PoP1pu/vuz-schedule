import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { Lesson } from '../database/models';
import { academicHours } from '../schedule/time';

@Injectable()
export class WorkloadService {
  constructor(private readonly db: DatabaseService) {}

  get(teacherId: string) {
    const teacher = this.db.data.users.find((u) => u.id === teacherId && u.role === 'teacher');
    if (!teacher) throw new NotFoundException('Преподаватель не найден');
    const limit = this.db.data.workload.find((w) => w.teacherId === teacherId)?.limit ?? 0;
    const assigned = this.assignedHours(teacherId);
    return { teacherId, teacherName: teacher.fullName, limit, assigned, remaining: round(limit - assigned) };
  }

  getAll() {
    return this.db.data.users.filter((u) => u.role === 'teacher').map((u) => this.get(u.id));
  }

  setLimit(teacherId: string, limit: number) {
    const current = this.get(teacherId);
    if (limit < current.assigned) {
      throw new BadRequestException(`Уже назначено ${current.assigned} ч — лимит не может быть меньше`);
    }
    const item = this.db.data.workload.find((w) => w.teacherId === teacherId);
    if (item) item.limit = limit;
    else this.db.data.workload.push({ teacherId, limit });
  }

  /** Бросает ошибку, если с этим занятием преподаватель выйдет за лимит */
  assertWithinLimit(lesson: Lesson): void {
    const { limit, teacherName } = this.get(lesson.teacherId);
    const total = round(this.assignedHours(lesson.teacherId, lesson.id) + academicHours(lesson));
    if (total > limit) {
      throw new BadRequestException(
        `Превышен лимит часов: ${teacherName} — получится ${total} ч при лимите ${limit} ч`,
      );
    }
  }

  private assignedHours(teacherId: string, exceptLessonId?: string): number {
    return round(
      this.db.data.lessons
        .filter((l) => l.teacherId === teacherId && l.id !== exceptLessonId)
        .reduce((sum, l) => sum + academicHours(l), 0),
    );
  }
}

const round = (n: number) => Math.round(n * 100) / 100;
