import { IsIn, IsISO8601, IsNotEmpty, IsString, Matches, MaxLength } from 'class-validator';
import { trim } from '../auth/dto';
import { LessonType } from '../database/models';

export const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
export const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

export class LessonDto {
  @trim()
  @IsString()
  @IsNotEmpty({ message: 'Укажите дисциплину' })
  @MaxLength(100)
  discipline: string;

  @IsString()
  @IsNotEmpty({ message: 'Выберите преподавателя' })
  teacherId: string;

  @IsString()
  @IsNotEmpty({ message: 'Выберите группу' })
  groupId: string;

  @Matches(DATE_PATTERN, { message: 'Укажите дату' })
  @IsISO8601({ strict: true }, { message: 'Такой даты не существует' })
  date: string;

  @Matches(TIME_PATTERN, { message: 'Укажите время начала' })
  startTime: string;

  @Matches(TIME_PATTERN, { message: 'Укажите время окончания' })
  endTime: string;

  @trim()
  @IsString()
  @IsNotEmpty({ message: 'Укажите аудиторию' })
  @MaxLength(20)
  room: string;

  @IsIn(['lecture', 'seminar', 'lab'], { message: 'Выберите тип занятия' })
  type: LessonType;
}
