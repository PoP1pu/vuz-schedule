import { DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ApiService } from '../../core/api.service';

@Component({
  selector: 'app-journal',
  imports: [DatePipe],
  template: `
    <h2>Журнал действий</h2>
    @for (entry of entries(); track entry.id) {
      <article class="card">
        <div class="muted">{{ entry.at | date: 'dd.MM.yyyy HH:mm' }} · {{ entry.userName }}</div>
        <div>{{ entry.action }}</div>
      </article>
    } @empty {
      <p class="empty">Записей пока нет.</p>
    }
  `,
})
export class JournalComponent {
  readonly entries = toSignal(inject(ApiService).journal(), { initialValue: [] });
}
