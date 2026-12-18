import { Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService, errorText } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-register',
  imports: [FormsModule, RouterLink],
  template: `
    <form class="card auth" (ngSubmit)="submit()">
      <h1>Регистрация</h1>
      <label>ФИО <input name="fullName" [(ngModel)]="form.fullName" autocomplete="name" required></label>
      <label>Email <input name="email" type="email" [(ngModel)]="form.email" autocomplete="email" required></label>
      <label>Пароль (от 6 символов)
        <input name="password" type="password" [(ngModel)]="form.password" autocomplete="new-password" required>
      </label>
      <label>Роль
        <select name="role" [(ngModel)]="form.role">
          <option value="student">Студент</option>
          <option value="teacher">Преподаватель</option>
        </select>
      </label>
      @if (form.role === 'student') {
        <label>Группа
          <select name="groupId" [(ngModel)]="form.groupId">
            <option value="">— выберите —</option>
            @for (g of groups(); track g.id) { <option [value]="g.id">{{ g.name }}</option> }
          </select>
        </label>
      }
      @if (error()) { <p class="error" role="alert">{{ error() }}</p> }
      <button [disabled]="busy()">Зарегистрироваться</button>
      <p>Уже есть аккаунт? <a routerLink="/login">Войти</a></p>
    </form>
  `,
})
export class RegisterComponent {
  private readonly auth = inject(AuthService);
  readonly groups = toSignal(inject(ApiService).groups(), { initialValue: [] });
  form = { fullName: '', email: '', password: '', role: 'student', groupId: '' };
  readonly error = signal('');
  readonly busy = signal(false);

  submit(): void {
    this.busy.set(true);
    this.error.set('');
    const { groupId, ...data } = this.form;
    this.auth.register(data.role === 'student' ? { ...data, groupId } : data).subscribe({
      next: () => this.auth.goHome(),
      error: (e) => {
        this.error.set(errorText(e));
        this.busy.set(false);
      },
    });
  }
}
