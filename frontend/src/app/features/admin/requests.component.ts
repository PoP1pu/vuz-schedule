import { Component, inject, signal } from '@angular/core';
import { ApiService, errorText } from '../../core/api.service';
import { RuDatePipe } from '../../shared/dates';
import { ChangeRequest, STATUS_NAMES } from '../../shared/models';

@Component({
  selector: 'app-admin-requests',
  imports: [RuDatePipe],
  template: `
    <h2>Заявки на перенос</h2>
    @if (error()) { <p class="error" role="alert">{{ error() }}</p> }
    @for (r of requests(); track r.id) {
      <article class="card">
        <div class="row">
          <strong>{{ r.teacherName }}</strong>
          <span class="badge" [class]="r.status">{{ statuses[r.status] }}</span>
        </div>
        <div>{{ r.lessonInfo }}</div>
        <div>Перенести на: <strong>{{ r.proposedDate | ruDate }}, {{ r.proposedTime }}</strong></div>
        <div class="muted">Причина: {{ r.reason }}</div>
        @if (r.status === 'pending') {
          <div class="actions">
            <button (click)="review(r, 'approved')">Одобрить</button>
            <button class="danger" (click)="review(r, 'rejected')">Отклонить</button>
          </div>
        }
      </article>
    } @empty {
      <p class="empty">Заявок пока нет.</p>
    }
  `,
})
export class AdminRequestsComponent {
  private readonly api = inject(ApiService);
  readonly statuses = STATUS_NAMES;
  readonly requests = signal<ChangeRequest[]>([]);
  readonly error = signal('');

  constructor() {
    this.load();
  }

  review(request: ChangeRequest, status: 'approved' | 'rejected'): void {
    this.error.set('');
    this.api.reviewRequest(request.id, status).subscribe({
      next: () => this.load(),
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
