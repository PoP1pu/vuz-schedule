import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { errorText } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-login',
  imports: [FormsModule, RouterLink],
  template: `
    <form class="card auth" (ngSubmit)="submit()">
      <h1>Расписание вуза</h1>
      <label>Логин / Email
        <input name="login" [(ngModel)]="login" autocomplete="username" required>
      </label>
      <label>Пароль
        <input name="password" type="password" [(ngModel)]="password" autocomplete="current-password" required>
      </label>
      @if (error()) { <p class="error" role="alert">{{ error() }}</p> }
      <button [disabled]="busy()">{{ busy() ? 'Входим…' : 'Войти' }}</button>
      <p>Нет аккаунта? <a routerLink="/register">Зарегистрироваться</a></p>
    </form>
  `,
})
export class LoginComponent {
  private readonly auth = inject(AuthService);
  login = '';
  password = '';
  readonly error = signal('');
  readonly busy = signal(false);

  submit(): void {
    this.busy.set(true);
    this.error.set('');
    this.auth.login(this.login, this.password).subscribe({
      next: () => this.auth.goHome(),
      error: (e) => {
        this.error.set(errorText(e));
        this.busy.set(false);
      },
    });
  }
}
