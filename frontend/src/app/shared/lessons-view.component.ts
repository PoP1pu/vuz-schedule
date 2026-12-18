import { Component, ElementRef, computed, input, output, signal, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RuDatePipe, addDays, isoDate, mondayOf } from './dates';
import { exportCsv } from './export-csv';
import { Lesson, TYPE_NAMES } from './models';

/**
 * Расписание с фильтрами для всех трёх ролей.
 * На узком экране — карточки, на широком — таблица (переключается в styles.css).
 */
@Component({
  selector: 'app-lessons-view',
  imports: [FormsModule, RuDatePipe],
  template: `
    <div class="filters">
      <label>Поиск
        <input type="search" placeholder="Дисциплина, преподаватель, группа"
               [ngModel]="search()" (ngModelChange)="search.set($event)">
      </label>
      <label>С даты <input type="date" [ngModel]="from()" (ngModelChange)="from.set($event)"></label>
      <label>По дату <input type="date" [ngModel]="to()" (ngModelChange)="to.set($event)"></label>
    </div>

    <div class="toolbar">
      <div class="tabs">
        <button [class.active]="mode() === 'list'" (click)="mode.set('list')">Список</button>
        <button [class.active]="mode() === 'week'" (click)="mode.set('week')">Неделя</button>
      </div>
      <button class="secondary" (click)="download()" [disabled]="!filtered().length">Скачать CSV</button>
    </div>

    @if (mode() === 'list') {
      @for (day of days(); track day.date) {
        <h3>{{ day.date | ruDate }}</h3>

        <div class="cards">
          @for (l of day.lessons; track l.id) {
            <article class="card">
              <div class="row">
                <strong>{{ l.startTime }}–{{ l.endTime }}</strong>
                <span class="badge" [class]="l.type">{{ types[l.type] }}</span>
              </div>
              <button class="link" (click)="open(l)">{{ l.discipline }}</button>
              <div class="muted">ауд. {{ l.room }} · {{ l.groupName }}</div>
              <div class="muted">{{ l.teacherName }}</div>
              @if (editable()) {
                <div class="actions">
                  <button class="secondary" (click)="edit.emit(l)">Изменить</button>
                  <button class="danger" (click)="remove.emit(l)">Удалить</button>
                </div>
              }
            </article>
          }
        </div>

        <table class="wide">
          <thead>
            <tr>
              <th>Время</th><th>Дисциплина</th><th>Преподаватель</th><th>Группа</th><th>Ауд.</th>
              @if (editable()) { <th>Действия</th> }
            </tr>
          </thead>
          <tbody>
            @for (l of day.lessons; track l.id) {
              <tr>
                <td class="nowrap">{{ l.startTime }}–{{ l.endTime }}</td>
                <td>
                  <button class="link" (click)="open(l)">{{ l.discipline }}</button>
                  <span class="badge" [class]="l.type">{{ types[l.type] }}</span>
                </td>
                <td>{{ l.teacherName }}</td>
                <td>{{ l.groupName }}</td>
                <td>{{ l.room }}</td>
                @if (editable()) {
                  <td class="nowrap">
                    <button class="secondary small" (click)="edit.emit(l)" title="Изменить" aria-label="Изменить">✏️</button>
                    <button class="danger small" (click)="remove.emit(l)" title="Удалить" aria-label="Удалить">🗑️</button>
                  </td>
                }
              </tr>
            }
          </tbody>
        </table>
      } @empty {
        <p class="empty">Занятий не найдено. Проверьте фильтры.</p>
      }
    } @else {
      <div class="toolbar">
        <button class="secondary" (click)="shiftWeek(-7)">← Раньше</button>
        <strong>{{ week()[0].date | ruDate: 'short' }} – {{ week()[6].date | ruDate: 'short' }}</strong>
        <button class="secondary" (click)="shiftWeek(7)">Позже →</button>
      </div>
      <div class="week">
        @for (day of week(); track day.date) {
          <section>
            <h4>{{ day.date | ruDate }}</h4>
            @for (l of day.lessons; track l.id) {
              <button class="slot" [class]="l.type" (click)="open(l)">
                <strong>{{ l.startTime }}–{{ l.endTime }}</strong>
                <span>{{ l.discipline }}</span>
                <span class="muted">ауд. {{ l.room }} · {{ l.groupName }}</span>
              </button>
            } @empty {
              <span class="muted">—</span>
            }
          </section>
        }
      </div>
    }

    <dialog #details>
      @if (selected(); as l) {
        <h3>{{ l.discipline }}</h3>
        <dl>
          <dt>Тип</dt><dd>{{ types[l.type] }}</dd>
          <dt>Дата</dt><dd>{{ l.date | ruDate }}</dd>
          <dt>Время</dt><dd>{{ l.startTime }}–{{ l.endTime }}</dd>
          <dt>Аудитория</dt><dd>{{ l.room }}</dd>
          <dt>Преподаватель</dt><dd>{{ l.teacherName }}</dd>
          <dt>Группа</dt><dd>{{ l.groupName }}</dd>
        </dl>
      }
      <button (click)="details.close()">Закрыть</button>
    </dialog>
  `,
})
export class LessonsViewComponent {
  readonly lessons = input.required<Lesson[]>();
  readonly editable = input(false);
  readonly edit = output<Lesson>();
  readonly remove = output<Lesson>();

  readonly types = TYPE_NAMES;
  readonly search = signal('');
  readonly from = signal(mondayOf(isoDate(new Date())));
  readonly to = signal('');
  readonly mode = signal<'list' | 'week'>('list');
  readonly weekStart = signal(mondayOf(isoDate(new Date())));
  readonly selected = signal<Lesson | null>(null);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('details');

  private readonly found = computed(() => {
    const query = this.search().trim().toLowerCase();
    return this.lessons().filter((l) =>
      `${l.discipline} ${l.teacherName} ${l.groupName} ${l.room}`.toLowerCase().includes(query),
    );
  });

  readonly filtered = computed(() =>
    this.found().filter((l) => (!this.from() || l.date >= this.from()) && (!this.to() || l.date <= this.to())),
  );

  /** Занятия, сгруппированные по дням (сервер уже отсортировал по дате и времени) */
  readonly days = computed(() => {
    const byDate = new Map<string, Lesson[]>();
    for (const lesson of this.filtered()) {
      byDate.set(lesson.date, [...(byDate.get(lesson.date) ?? []), lesson]);
    }
    return [...byDate].map(([date, lessons]) => ({ date, lessons }));
  });

  /** Недельная сетка листается кнопками, поэтому фильтр по датам на неё не действует */
  readonly week = computed(() =>
    Array.from({ length: 7 }, (_, i) => {
      const date = addDays(this.weekStart(), i);
      return { date, lessons: this.found().filter((l) => l.date === date) };
    }),
  );

  shiftWeek(days: number): void {
    this.weekStart.update((date) => addDays(date, days));
  }

  open(lesson: Lesson): void {
    this.selected.set(lesson);
    this.dialog().nativeElement.showModal();
  }

  download(): void {
    exportCsv(this.mode() === 'week' ? this.week().flatMap((d) => d.lessons) : this.filtered());
  }
}
