import { Pipe, PipeTransform } from '@angular/core';

/** Дата в формате ГГГГ-ММ-ДД по местному времени */
export function isoDate(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function addDays(iso: string, days: number): string {
  const date = new Date(`${iso}T00:00:00`);
  date.setDate(date.getDate() + days);
  return isoDate(date);
}

export function mondayOf(iso: string): string {
  const day = new Date(`${iso}T00:00:00`).getDay();
  return addDays(iso, -((day + 6) % 7));
}

/** 2026-12-17 → «четверг, 17 декабря» */
@Pipe({ name: 'ruDate' })
export class RuDatePipe implements PipeTransform {
  transform(iso: string, style: 'long' | 'short' = 'long'): string {
    const date = new Date(`${iso}T00:00:00`);
    return style === 'short'
      ? date.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit' })
      : date.toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' });
  }
}
