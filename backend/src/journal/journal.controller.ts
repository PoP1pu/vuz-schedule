import { Controller, Get } from '@nestjs/common';
import { Roles } from '../auth/decorators';
import { DatabaseService } from '../database/database.service';

@Controller('journal')
export class JournalController {
  constructor(private readonly db: DatabaseService) {}

  @Roles('admin')
  @Get()
  findAll() {
    return this.db.data.journal;
  }
}
