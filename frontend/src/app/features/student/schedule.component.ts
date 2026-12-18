import { Component, inject, signal } from '@angular/core';
import { ApiService, errorText } from '../../core/api.service';
import { LessonsViewComponent } from '../../shared/lessons-view.component';
import { Lesson } from '../../shared/models';

@Component({
  selector: 'app-student-schedule',
  imports: [LessonsViewComponent],
  template: `
    <h2>Расписание группы</h2>
    @if (error()) { <p class="error" role="alert">{{ error() }}</p> }
    <app-lessons-view [lessons]="lessons()" />
  `,
})
export class StudentScheduleComponent {
  readonly lessons = signal<Lesson[]>([]);
  readonly error = signal('');

  constructor() {
    inject(ApiService).schedule().subscribe({
      next: (lessons) => this.lessons.set(lessons),
      error: (e) => this.error.set(errorText(e)),
    });
  }
}
