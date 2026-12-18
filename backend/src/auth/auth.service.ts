import { BadRequestException, ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { compare, hash } from 'bcryptjs';
import { DatabaseService } from '../database/database.service';
import { User } from '../database/models';
import { toPublicUser } from '../users/public-user';
import { LoginDto, RegisterDto } from './dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly db: DatabaseService,
    private readonly jwt: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const email = dto.email.toLowerCase();
    if (dto.role === 'student' && !this.db.data.groups.some((g) => g.id === dto.groupId)) {
      throw new BadRequestException('Такой группы нет');
    }
    const passwordHash = await hash(dto.password, 10);
    // Проверяем занятость email после await, чтобы два одновременных запроса не создали дубль
    if (this.db.data.users.some((u) => u.email === email)) {
      throw new ConflictException('Пользователь с таким email уже есть');
    }
    const user: User = {
      id: this.db.newId(),
      fullName: dto.fullName,
      email,
      passwordHash,
      role: dto.role,
      status: 'active',
      groupId: dto.role === 'student' ? dto.groupId : undefined,
    };
    this.db.data.users.push(user);
    if (user.role === 'teacher') this.db.data.workload.push({ teacherId: user.id, limit: 72 });
    this.db.save();
    return this.session(user);
  }

  async login(dto: LoginDto) {
    const login = dto.login.toLowerCase();
    const user = this.db.data.users.find((u) => u.email === login || u.login === login);
    if (!user || !(await compare(dto.password, user.passwordHash))) {
      throw new UnauthorizedException('Неверный логин или пароль');
    }
    return this.session(user);
  }

  private session(user: User) {
    return { token: this.jwt.sign({ sub: user.id }), user: toPublicUser(user, this.db.data) };
  }
}
