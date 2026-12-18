import { Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { map } from 'rxjs';
import { ApiService, errorText } from '../../core/api.service';
import { isoDate } from '../../shared/dates';
import { LessonsViewComponent } from '../../shared/lessons-view.component';
import { Lesson, LessonData } from '../../shared/models';

const emptyLesson = (): LessonData => ({
  discipline: '', teacherId: '', groupId: '', date: isoDate(new Date()),
  startTime: '09:00', endTime: '10:30', room: '', type: 'lecture',
});

@Component({
  selector: 'app-admin-schedule',
  imports: [FormsModule, LessonsViewComponent],
  template: `
    <div class="toolbar">
      <h2>Расписание</h2>
      <button (click)="openForm()">+ Добавить занятие</button>
    </div>
    @if (pageError()) { <p class="error" role="alert">{{ pageError() }}</p> }

    <app-lessons-view [lessons]="lessons()" [editable]="true" (edit)="openForm($event)" (remove)="remove($event)" />

    <dialog #dialog>
      <form (ngSubmit)="save()">
        <h3>{{ editingId() ? 'Изменить занятие' : 'Новое занятие' }}</h3>
        <label>Дисциплина <input name="discipline" [(ngModel)]="form().discipline" required></label>
        <label>Тип
          <select name="type" [(ngModel)]="form().type">
            <option value="lecture">Лекция</option>
            <option value="seminar">Семинар</option>
            <option value="lab">Лабораторная</option>
          </select>
        </label>
        <label>Преподаватель
          <select name="teacherId" [(ngModel)]="form().teacherId">
            <option value="">— выберите —</option>
            @for (t of teachers(); track t.id) { <option [value]="t.id">{{ t.fullName }}</option> }
          </select>
        </label>
        <label>Группа
          <select name="groupId" [(ngModel)]="form().groupId">
            <option value="">— выберите —</option>
            @for (g of groups(); track g.id) { <option [value]="g.id">{{ g.name }}</option> }
          </select>
        </label>
        <label>Дата <input name="date" type="date" [(ngModel)]="form().date" required></label>
        <div class="pair">
          <label>Начало <input name="startTime" type="time" [(ngModel)]="form().startTime" required></label>
          <label>Конец <input name="endTime" type="time" [(ngModel)]="form().endTime" required></label>
        </div>
        <label>Аудитория <input name="room" [(ngModel)]="form().room" required></label>
        @if (formError()) { <p class="error" role="alert">{{ formError() }}</p> }
        <div class="actions">
          <button>Сохранить</button>
          <button type="button" class="secondary" (click)="dialog.close()">Отмена</button>
        </div>
      </form>
    </dialog>
  `,
})
export class AdminScheduleComponent {
  private readonly api = inject(ApiService);
  readonly teachers = toSignal(
    this.api.users().pipe(map((users) => users.filter((u) => u.role === 'teacher'))),
    { initialValue: [] },
  );
  readonly groups = toSignal(this.api.groups(), { initialValue: [] });
  readonly lessons = signal<Lesson[]>([]);
  readonly form = signal(emptyLesson());
  readonly editingId = signal('');
  readonly formError = signal('');
  readonly pageError = signal('');
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  constructor() {
    this.load();
  }

  openForm(lesson?: Lesson): void {
    if (lesson) {
      const { id, teacherName, groupName, ...data } = lesson;
      this.form.set(data);
      this.editingId.set(id);
    } else {
      this.form.set(emptyLesson());
      this.editingId.set('');
    }
    this.formError.set('');
    this.dialog().nativeElement.showModal();
  }

  save(): void {
    const id = this.editingId();
    const request = id ? this.api.updateLesson(id, this.form()) : this.api.createLesson(this.form());
    request.subscribe({
      next: () => {
        this.dialog().nativeElement.close();
        this.load();
      },
      error: (e) => this.formError.set(errorText(e)),
    });
  }

  remove(lesson: Lesson): void {
    if (!confirm(`Удалить занятие «${lesson.discipline}» (${lesson.groupName}, ${lesson.date})?`)) return;
    this.api.deleteLesson(lesson.id).subscribe({
      next: () => this.load(),
      error: (e) => this.pageError.set(errorText(e)),
    });
  }

  private load(): void {
    this.api.schedule().subscribe({
      next: (lessons) => this.lessons.set(lessons),
      error: (e) => this.pageError.set(errorText(e)),
    });
  }
}
