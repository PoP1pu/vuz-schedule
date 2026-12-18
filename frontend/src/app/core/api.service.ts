import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { ChangeRequest, Group, JournalEntry, Lesson, LessonData, User, Workload } from '../shared/models';
import { API_URL } from './api-url';

/** Все обращения к REST API в одном месте */
@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);

  groups = () => this.http.get<Group[]>(`${API_URL}/groups`);

  users = () => this.http.get<User[]>(`${API_URL}/users`);
  deleteUser = (id: string) => this.http.delete<void>(`${API_URL}/users/${id}`);

  schedule = (scope = '') => this.http.get<Lesson[]>(`${API_URL}/schedule`, { params: { scope } });
  createLesson = (data: LessonData) => this.http.post<Lesson>(`${API_URL}/schedule`, data);
  updateLesson = (id: string, data: LessonData) => this.http.put<Lesson>(`${API_URL}/schedule/${id}`, data);
  deleteLesson = (id: string) => this.http.delete<void>(`${API_URL}/schedule/${id}`);

  requests = () => this.http.get<ChangeRequest[]>(`${API_URL}/requests`);
  createRequest = (data: object) => this.http.post<ChangeRequest>(`${API_URL}/requests`, data);
  reviewRequest = (id: string, status: 'approved' | 'rejected') =>
    this.http.patch<ChangeRequest>(`${API_URL}/requests/${id}`, { status });

  workloads = () => this.http.get<Workload[]>(`${API_URL}/workload`);
  workload = (teacherId: string) => this.http.get<Workload>(`${API_URL}/workload/${teacherId}`);
  setLimit = (teacherId: string, limit: number) =>
    this.http.put<Workload>(`${API_URL}/workload/${teacherId}`, { limit });

  journal = () => this.http.get<JournalEntry[]>(`${API_URL}/journal`);
}

/** Достаёт понятный текст ошибки из ответа сервера */
export function errorText(error: HttpErrorResponse): string {
  if (error.status === 0) return 'Сервер недоступен. Попробуйте чуть позже.';
  const message = error.error?.message;
  return Array.isArray(message) ? message.join('. ') : message || 'Что-то пошло не так';
}
