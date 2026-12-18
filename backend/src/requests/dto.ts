import { IsIn, IsISO8601, IsString, Matches, MaxLength, MinLength } from 'class-validator';
import { trim } from '../auth/dto';
import { DATE_PATTERN, TIME_PATTERN } from '../schedule/lesson.dto';

export class CreateRequestDto {
  @IsString()
  lessonId: string;

  @Matches(DATE_PATTERN, { message: 'Укажите желаемую дату' })
  @IsISO8601({ strict: true }, { message: 'Такой даты не существует' })
  proposedDate: string;

  @Matches(TIME_PATTERN, { message: 'Укажите желаемое время' })
  proposedTime: string;

  @trim()
  @IsString()
  @MinLength(3, { message: 'Опишите причину переноса' })
  @MaxLength(500)
  reason: string;
}

export class ReviewRequestDto {
  @IsIn(['approved', 'rejected'])
  status: 'approved' | 'rejected';
}
