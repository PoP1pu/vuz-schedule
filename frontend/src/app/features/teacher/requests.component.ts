import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ApiService, errorText } from '../../core/api.service';
import { RuDatePipe, isoDate } from '../../shared/dates';
import { ChangeRequest, STATUS_NAMES } from '../../shared/models';

const emptyForm = () => ({ lessonId: '', proposedDate: '', proposedTime: '', reason: '' });

@Component({
  selector: 'app-teacher-requests',
  imports: [FormsModule, RuDatePipe],
  template: `
    <h2>Предложить перенос занятия</h2>
    <form class="card" (ngSubmit)="send()">
      <label>Занятие
        <select name="lessonId" [(ngModel)]="form().lessonId">
          <option value="">— выберите —</option>
          @for (l of upcoming(); track l.id) {
            <option [value]="l.id">{{ l.date | ruDate: 'short' }} {{ l.startTime }} · {{ l.discipline }} · {{ l.groupName }}</option>
          }
        </select>
      </label>
      <div class="pair">
        <label>Новая дата <input name="proposedDate" type="date" [(ngModel)]="form().proposedDate" required></label>
        <label>Новое время <input name="proposedTime" type="time" [(ngModel)]="form().proposedTime" required></label>
      </div>
      <label>Причина <textarea name="reason" rows="3" [(ngModel)]="form().reason" required></textarea></label>
      @if (error()) { <p class="error" role="alert">{{ error() }}</p> }
      <button>Отправить заявку</button>
    </form>

    <h2>Мои заявки</h2>
    @for (r of requests(); track r.id) {
      <article class="card">
        <div class="row">
          <strong>{{ r.proposedDate | ruDate }}, {{ r.proposedTime }}</strong>
          <span class="badge" [class]="r.status">{{ statuses[r.status] }}</span>
        </div>
        <div>{{ r.lessonInfo }}</div>
        <div class="muted">Причина: {{ r.reason }}</div>
      </article>
    } @empty {
      <p class="empty">Вы ещё не подавали заявок.</p>
    }
  `,
})
export class TeacherRequestsComponent {
  private readonly api = inject(ApiService);
  private readonly lessons = toSignal(this.api.schedule(), { initialValue: [] });
  readonly upcoming = computed(() => this.lessons().filter((l) => l.date >= isoDate(new Date())));
  readonly statuses = STATUS_NAMES;
  readonly requests = signal<ChangeRequest[]>([]);
  readonly form = signal(emptyForm());
  readonly error = signal('');

  constructor() {
    this.load();
  }

  send(): void {
    this.error.set('');
    if (!this.form().lessonId) {
      this.error.set('Выберите занятие');
      return;
    }
    this.api.createRequest(this.form()).subscribe({
      next: () => {
        this.form.set(emptyForm());
        this.load();
      },
      error: (e) => this.error.set(errorText(e)),
    });
  }

  private load(): void {
    this.api.requests().subscribe({
      next: (requests) => this.requests.set(requests),
      error: (e) => this.error.set(errorText(e)),
    });
  }
}
