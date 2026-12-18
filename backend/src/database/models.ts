export type Role = 'admin' | 'teacher' | 'student';
export type LessonType = 'lecture' | 'seminar' | 'lab';
export type RequestStatus = 'pending' | 'approved' | 'rejected';

export interface User {
  id: string;
  fullName: string;
  email: string;
  login?: string; // есть только у предустановленного администратора
  passwordHash: string;
  role: Role;
  status: 'active';
  groupId?: string; // только у студентов
}

export interface Group {
  id: string;
  name: string;
}

export interface Lesson {
  id: string;
  discipline: string;
  teacherId: string;
  groupId: string;
  date: string; // ГГГГ-ММ-ДД
  startTime: string; // ЧЧ:ММ
  endTime: string;
  room: string;
  type: LessonType;
}

export interface ChangeRequest {
  id: string;
  lessonId: string;
  lessonInfo: string; // описание занятия на момент подачи заявки
  teacherId: string;
  proposedDate: string;
  proposedTime: string;
  reason: string;
  status: RequestStatus;
}

export interface Workload {
  teacherId: string;
  limit: number; // академические часы на семестр
}

export interface JournalEntry {
  id: string;
  at: string;
  userName: string;
  action: string;
}

export interface Db {
  users: User[];
  groups: Group[];
  lessons: Lesson[];
  requests: ChangeRequest[];
  workload: Workload[];
  journal: JournalEntry[];
}
