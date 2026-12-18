import { Transform } from 'class-transformer';
import { IsEmail, IsIn, IsNotEmpty, IsString, MaxLength, MinLength, ValidateIf } from 'class-validator';

export const trim = () =>
  Transform(({ value }) => (typeof value === 'string' ? value.trim() : value));

export class RegisterDto {
  @trim()
  @IsString()
  @MinLength(3, { message: 'Укажите ФИО' })
  @MaxLength(100)
  fullName: string;

  @trim()
  @IsEmail({}, { message: 'Некорректный email' })
  email: string;

  @IsString()
  @MinLength(6, { message: 'Пароль — минимум 6 символов' })
  @MaxLength(72, { message: 'Пароль слишком длинный' })
  password: string;

  @IsIn(['teacher', 'student'], { message: 'Можно выбрать только роль студента или преподавателя' })
  role: 'teacher' | 'student';

  @ValidateIf((dto) => dto.role === 'student')
  @IsNotEmpty({ message: 'Выберите группу' })
  @IsString()
  groupId?: string;
}

export class LoginDto {
  @trim()
  @IsString()
  @IsNotEmpty({ message: 'Введите логин или email' })
  login: string;

  @IsString()
  @IsNotEmpty({ message: 'Введите пароль' })
  @MaxLength(72)
  password: string;
}
