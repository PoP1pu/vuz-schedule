import { Component, inject, signal } from '@angular/core';
import { ApiService, errorText } from '../../core/api.service';
import { Workload } from '../../shared/models';

@Component({
  selector: 'app-admin-workload',
  template: `
    <h2>Лимиты часов</h2>
    <p class="muted">Академический час — 45 минут. Лимит задаётся на семестр.</p>
    @if (error()) { <p class="error" role="alert">{{ error() }}</p> }
    @if (saved()) { <p class="success" role="status">{{ saved() }}</p> }
    @for (w of items(); track w.teacherId) {
      <article class="card">
        <strong>{{ w.teacherName }}</strong>
        <div>Назначено {{ w.assigned }} ч, остаток {{ w.remaining }} ч</div>
        <progress [value]="w.assigned" [max]="w.limit || 1"></progress>
        <div class="inline">
          <label>Лимит, ч <input #limit type="number" min="0" max="2000" [value]="w.limit"></label>
          <button (click)="save(w, limit.valueAsNumber)">Сохранить</button>
        </div>
      </article>
    } @empty {
      <p class="empty">Преподавателей пока нет.</p>
    }
  `,
})
export class AdminWorkloadComponent {
  private readonly api = inject(ApiService);
  readonly items = signal<Workload[]>([]);
  readonly error = signal('');
  readonly saved = signal('');

  constructor() {
    this.load();
  }

  save(item: Workload, limit: number): void {
    this.error.set('');
    this.saved.set('');
    this.api.setLimit(item.teacherId, limit).subscribe({
      next: () => {
        this.saved.set(`Лимит сохранён: ${item.teacherName}`);
        this.load();
      },
      error: (e) => this.error.set(errorText(e)),
    });
  }

  private load(): void {
    this.api.workloads().subscribe({
      next: (items) => this.items.set(items),
      error: (e) => this.error.set(errorText(e)),
    });
  }
}
