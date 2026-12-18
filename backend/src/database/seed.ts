import { hashSync } from 'bcryptjs';
import { Db, Lesson, LessonType, User } from './models';

/** Дата в текущей неделе: 0 — понедельник, 7 — понедельник следующей недели */
function dayOfWeek(offset: number): string {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() - ((date.getUTCDay() + 6) % 7) + offset);
  return date.toISOString().slice(0, 10);
}

/** Начальные данные: создаются, если файла db.json ещё нет */
export function createSeed(): Db {
  const user = (
    id: string,
    fullName: string,
    email: string,
    role: User['role'],
    password: string,
    extra: Partial<User> = {},
  ): User => ({
    id, fullName, email, role, status: 'active',
    passwordHash: hashSync(password, 10),
    ...extra,
  });

  const lesson = (
    id: number, day: number, startTime: string, endTime: string,
    discipline: string, teacherId: string, groupId: string, room: string, type: LessonType,
  ): Lesson => ({
    id: `l${id}`, date: dayOfWeek(day), startTime, endTime,
    discipline, teacherId, groupId, room, type,
  });

  const week: Lesson[] = [];
  let id = 1;
  for (const shift of [0, 7]) {
    week.push(
      lesson(id++, shift + 0, '09:00', '10:30', 'Базы данных', 't1', 'g1', '305', 'lecture'),
      lesson(id++, shift + 0, '10:40', '12:10', 'Веб-программирование', 't2', 'g1', '214', 'lab'),
      lesson(id++, shift + 1, '09:00', '10:30', 'Базы данных', 't1', 'g2', '305', 'seminar'),
      lesson(id++, shift + 2, '12:40', '14:10', 'Веб-программирование', 't2', 'g2', '214', 'lecture'),
      lesson(id++, shift + 3, '10:40', '12:10', 'Базы данных', 't1', 'g1', '118', 'lab'),
      lesson(id++, shift + 4, '09:00', '10:30', 'Алгоритмы', 't2', 'g1', '402', 'seminar'),
    );
  }

  return {
    users: [
      user('admin', 'Волков Дмитрий Николаевич', 'admin@vuz.ru', 'admin',
        process.env.ADMIN_PASSWORD || 'admin123', { login: 'admin' }),
      user('t1', 'Иванов Пётр Сергеевич', 'ivanov@vuz.ru', 'teacher', 'teacher123'),
      user('t2', 'Смирнова Анна Олеговна', 'smirnova@vuz.ru', 'teacher', 'teacher123'),
      user('s1', 'Кузнецов Илья Андреевич', 'student@vuz.ru', 'student', 'student123', { groupId: 'g1' }),
    ],
    groups: [
      { id: 'g1', name: 'ИС-21' },
      { id: 'g2', name: 'ИС-22' },
      { id: 'g3', name: 'ПИ-21' },
    ],
    lessons: week,
    requests: [],
    workload: [
      { teacherId: 't1', limit: 72 },
      { teacherId: 't2', limit: 72 },
    ],
    journal: [],
  };
}
