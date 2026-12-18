import { Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from './core/auth.service';
import { ROLE_NAMES, Role } from './shared/models';

const MENU: Record<Role, { link: string; icon: string; label: string }[]> = {
  admin: [
    { link: '/admin/schedule', icon: '📅', label: 'Расписание' },
    { link: '/admin/requests', icon: '📨', label: 'Заявки' },
    { link: '/admin/workload', icon: '⏱️', label: 'Часы' },
    { link: '/admin/users', icon: '👥', label: 'Люди' },
    { link: '/admin/journal', icon: '📋', label: 'Журнал' },
  ],
  teacher: [
    { link: '/teacher/schedule', icon: '📅', label: 'Расписание' },
    { link: '/teacher/requests', icon: '📨', label: 'Заявки' },
  ],
  student: [{ link: '/student/schedule', icon: '📅', label: 'Расписание' }],
};

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    @if (auth.user(); as user) {
      <header>
        <div class="who">
          <strong>{{ user.fullName }}</strong>
          <span class="muted">{{ roles[user.role] }}{{ user.groupName ? ', группа ' + user.groupName : '' }}</span>
        </div>
        <button class="secondary" (click)="auth.logout()">Выйти</button>
      </header>
      <nav>
        @for (item of menu(); track item.link) {
          <a [routerLink]="item.link" routerLinkActive="active">
            <span class="icon" aria-hidden="true">{{ item.icon }}</span>{{ item.label }}
          </a>
        }
      </nav>
    }
    <main><router-outlet /></main>
  `,
})
export class AppComponent {
  readonly auth = inject(AuthService);
  readonly roles = ROLE_NAMES;
  readonly menu = computed(() => {
    const user = this.auth.user();
    return user ? MENU[user.role] : [];
  });
}
