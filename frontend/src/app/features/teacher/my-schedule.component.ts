import { Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ApiService, errorText } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { LessonsViewComponent } from '../../shared/lessons-view.component';
import { Lesson } from '../../shared/models';

@Component({
  selector: 'app-my-schedule',
  imports: [LessonsViewComponent],
  template: `
    @if (workload(); as w) {
      <section class="stats">
        <div class="card"><span class="muted">Лимит</span><strong>{{ w.limit }} ч</strong></div>
        <div class="card"><span class="muted">Назначено</span><strong>{{ w.assigned }} ч</strong></div>
        <div class="card"><span class="muted">Остаток</span><strong>{{ w.remaining }} ч</strong></div>
      </section>
    }
    <div class="toolbar">
      <h2>Расписание</h2>
      <div class="tabs">
        <button [class.active]="scope() === ''" (click)="load('')">Мои занятия</button>
        <button [class.active]="scope() === 'groups'" (click)="load('groups')">Мои группы</button>
      </div>
    </div>
    @if (error()) { <p class="error" role="alert">{{ error() }}</p> }
    <app-lessons-view [lessons]="lessons()" />
  `,
})
export class MyScheduleComponent {
  private readonly api = inject(ApiService);
  readonly workload = toSignal(this.api.workload(inject(AuthService).user()!.id));
  readonly scope = signal('');
  readonly lessons = signal<Lesson[]>([]);
  readonly error = signal('');

  constructor() {
    this.load('');
  }

  load(scope: string): void {
    this.scope.set(scope);
    this.api.schedule(scope).subscribe({
      next: (lessons) => this.lessons.set(lessons),
      error: (e) => this.error.set(errorText(e)),
    });
  }
}
