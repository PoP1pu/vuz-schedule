export type Role = 'admin' | 'teacher' | 'student';
export type LessonType = 'lecture' | 'seminar' | 'lab';
export type RequestStatus = 'pending' | 'approved' | 'rejected';

export interface User {
  id: string;
  fullName: string;
  email: string;
  role: Role;
  status: 'active';
  groupId?: string;
  groupName?: string;
}

export interface Group {
  id: string;
  name: string;
}

export interface LessonData {
  discipline: string;
  teacherId: string;
  groupId: string;
  date: string;
  startTime: string;
  endTime: string;
  room: string;
  type: LessonType;
}

export interface Lesson extends LessonData {
  id: string;
  teacherName: string;
  groupName: string;
}

export interface ChangeRequest {
  id: string;
  lessonId: string;
  lessonInfo: string;
  teacherId: string;
  teacherName: string;
  proposedDate: string;
  proposedTime: string;
  reason: string;
  status: RequestStatus;
}

export interface Workload {
  teacherId: string;
  teacherName: string;
  limit: number;
  assigned: number;
  remaining: number;
}

export interface JournalEntry {
  id: string;
  at: string;
  userName: string;
  action: string;
}

export const ROLE_NAMES: Record<Role, string> = {
  admin: 'Администратор',
  teacher: 'Преподаватель',
  student: 'Студент',
};
export const TYPE_NAMES: Record<LessonType, string> = {
  lecture: 'Лекция',
  seminar: 'Семинар',
  lab: 'Лабораторная',
};
export const STATUS_NAMES: Record<RequestStatus, string> = {
  pending: 'На рассмотрении',
  approved: 'Одобрена',
  rejected: 'Отклонена',
};
