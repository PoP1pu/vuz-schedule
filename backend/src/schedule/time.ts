import { Lesson } from '../database/models';

export const toMinutes = (time: string): number => {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
};

export const toTime = (minutes: number): string =>
  `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;

/** 1 академический час = 45 минут */
export const academicHours = (lesson: Lesson): number =>
  Math.round(((toMinutes(lesson.endTime) - toMinutes(lesson.startTime)) / 45) * 100) / 100;
