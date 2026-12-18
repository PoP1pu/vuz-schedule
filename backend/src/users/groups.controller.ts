import { Controller, Get } from '@nestjs/common';
import { Public } from '../auth/decorators';
import { DatabaseService } from '../database/database.service';

@Controller('groups')
export class GroupsController {
  constructor(private readonly db: DatabaseService) {}

  // Список групп нужен на странице регистрации, поэтому доступен без входа
  @Public()
  @Get()
  findAll() {
    return this.db.data.groups;
  }
}
