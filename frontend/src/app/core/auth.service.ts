import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, map, tap } from 'rxjs';
import { User } from '../shared/models';
import { API_URL } from './api-url';

interface Session {
  token: string;
  user: User;
}

const STORAGE_KEY = 'session';

function readSession(): Session | null {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
  } catch {
    return null;
  }
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly session = signal<Session | null>(readSession());

  readonly user = () => this.session()?.user ?? null;
  readonly token = () => this.session()?.token ?? null;

  login(login: string, password: string): Observable<User> {
    return this.open(this.http.post<Session>(`${API_URL}/auth/login`, { login, password }));
  }

  register(data: object): Observable<User> {
    return this.open(this.http.post<Session>(`${API_URL}/auth/register`, data));
  }

  logout(): void {
    localStorage.removeItem(STORAGE_KEY);
    this.session.set(null);
    this.router.navigateByUrl('/login');
  }

  goHome(): void {
    this.router.navigateByUrl(this.homeUrl());
  }

  homeUrl(): string {
    const user = this.user();
    return user ? `/${user.role}/schedule` : '/login';
  }

  private open(request: Observable<Session>): Observable<User> {
    return request.pipe(
      tap((session) => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
        this.session.set(session);
      }),
      map((session) => session.user),
    );
  }
}
