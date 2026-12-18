import { Component, inject, signal } from '@angular/core';
import { ApiService, errorText } from '../../core/api.service';
import { ROLE_NAMES, User } from '../../shared/models';

@Component({
  selector: 'app-users',
  template: `
    <h2>Пользователи</h2>
    @if (error()) { <p class="error" role="alert">{{ error() }}</p> }
    <table class="stack">
      <thead><tr><th>ФИО</th><th>Роль</th><th>Email</th><th>Статус</th><th></th></tr></thead>
      <tbody>
        @for (u of users(); track u.id) {
          <tr>
            <td data-label="ФИО">{{ u.fullName }}</td>
            <td data-label="Роль">{{ roles[u.role] }}{{ u.groupName ? ' (' + u.groupName + ')' : '' }}</td>
            <td data-label="Email">{{ u.email }}</td>
            <td data-label="Статус">Активен</td>
            <td>
              @if (u.role !== 'admin') {
                <button class="danger small" (click)="remove(u)">Удалить</button>
              }
            </td>
          </tr>
        }
      </tbody>
    </table>
  `,
})
export class UsersComponent {
  private readonly api = inject(ApiService);
  readonly roles = ROLE_NAMES;
  readonly users = signal<User[]>([]);
  readonly error = signal('');

  constructor() {
    this.load();
  }

  remove(user: User): void {
    const extra = user.role === 'teacher' ? ' Его занятия и заявки тоже будут удалены.' : '';
    if (!confirm(`Удалить пользователя «${user.fullName}»?${extra}`)) return;
    this.api.deleteUser(user.id).subscribe({
      next: () => this.load(),
      error: (e) => this.error.set(errorText(e)),
    });
  }

  private load(): void {
    this.api.users().subscribe({
      next: (users) => this.users.set(users),
      error: (e) => this.error.set(errorText(e)),
    });
  }
}
