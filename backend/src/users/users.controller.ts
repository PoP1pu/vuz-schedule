import { BadRequestException, Controller, Delete, Get, HttpCode, NotFoundException, Param } from '@nestjs/common';
import { CurrentUser, Roles } from '../auth/decorators';
import { DatabaseService } from '../database/database.service';
import { User } from '../database/models';
import { JournalService } from '../journal/journal.service';
import { toPublicUser } from './public-user';

@Roles('admin')
@Controller('users')
export class UsersController {
  constructor(
    private readonly db: DatabaseService,
    private readonly journal: JournalService,
  ) {}

  @Get()
  findAll() {
    return this.db.data.users.map((u) => toPublicUser(u, this.db.data));
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id') id: string, @CurrentUser() admin: User) {
    const data = this.db.data;
    const user = data.users.find((u) => u.id === id);
    if (!user) throw new NotFoundException('Пользователь не найден');
    if (user.role === 'admin') throw new BadRequestException('Администратора удалить нельзя');

    data.users = data.users.filter((u) => u.id !== id);
    // Вместе с преподавателем удаляются его занятия, заявки и лимит
    data.lessons = data.lessons.filter((l) => l.teacherId !== id);
    data.requests = data.requests.filter((r) => r.teacherId !== id);
    data.workload = data.workload.filter((w) => w.teacherId !== id);
    this.journal.add(admin, `Удалён пользователь: ${user.fullName}`);
    this.db.save();
  }
}
