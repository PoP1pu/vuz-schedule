import { Body, Controller, Get, HttpCode, Post } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { User } from '../database/models';
import { toPublicUser } from '../users/public-user';
import { AuthService } from './auth.service';
import { CurrentUser, Public } from './decorators';
import { LoginDto, RegisterDto } from './dto';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly db: DatabaseService,
  ) {}

  @Public()
  @Post('register')
  register(@Body() dto: RegisterDto) {
    return this.auth.register(dto);
  }

  @Public()
  @HttpCode(200)
  @Post('login')
  login(@Body() dto: LoginDto) {
    return this.auth.login(dto);
  }

  @Get('me')
  me(@CurrentUser() user: User) {
    return toPublicUser(user, this.db.data);
  }
}
