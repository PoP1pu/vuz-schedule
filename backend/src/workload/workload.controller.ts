import { Body, Controller, ForbiddenException, Get, Param, Put } from '@nestjs/common';
import { IsInt, Max, Min } from 'class-validator';
import { CurrentUser, Roles } from '../auth/decorators';
import { DatabaseService } from '../database/database.service';
import { User } from '../database/models';
import { JournalService } from '../journal/journal.service';
import { WorkloadService } from './workload.service';

class LimitDto {
  @IsInt({ message: 'Лимит — целое число часов' })
  @Min(0)
  @Max(2000)
  limit: number;
}

@Controller('workload')
export class WorkloadController {
  constructor(
    private readonly workload: WorkloadService,
    private readonly journal: JournalService,
    private readonly db: DatabaseService,
  ) {}

  @Roles('admin')
  @Get()
  findAll() {
    return this.workload.getAll();
  }

  @Roles('admin', 'teacher')
  @Get(':teacherId')
  findOne(@Param('teacherId') teacherId: string, @CurrentUser() user: User) {
    if (user.role === 'teacher' && user.id !== teacherId) {
      throw new ForbiddenException('Можно смотреть только свою нагрузку');
    }
    return this.workload.get(teacherId);
  }

  @Roles('admin')
  @Put(':teacherId')
  update(@Param('teacherId') teacherId: string, @Body() dto: LimitDto, @CurrentUser() admin: User) {
    this.workload.setLimit(teacherId, dto.limit);
    const result = this.workload.get(teacherId);
    this.journal.add(admin, `Лимит часов: ${result.teacherName} — ${dto.limit} ч`);
    this.db.save();
    return result;
  }
}
