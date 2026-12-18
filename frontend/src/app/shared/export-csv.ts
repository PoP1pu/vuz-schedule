import { Lesson, TYPE_NAMES } from './models';

/** Выгрузка занятий в CSV (открывается в Excel) */
export function exportCsv(lessons: Lesson[]): void {
  const cell = (value: string) => {
    // Значения, начинающиеся с = + - @, Excel принял бы за формулу
    const safe = /^[=+\-@]/.test(value) ? `'${value}` : value;
    return `"${safe.replace(/"/g, '""')}"`;
  };
  const rows = [
    ['Дата', 'Начало', 'Конец', 'Дисциплина', 'Тип', 'Преподаватель', 'Группа', 'Аудитория'],
    ...lessons.map((l) => [
      l.date, l.startTime, l.endTime, l.discipline, TYPE_NAMES[l.type], l.teacherName, l.groupName, l.room,
    ]),
  ];
  const csv = '\uFEFF' + rows.map((row) => row.map(cell).join(';')).join('\r\n');
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  link.download = 'schedule.csv';
  link.click();
  URL.revokeObjectURL(link.href);
}
