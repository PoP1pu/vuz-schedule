import { Body, Controller, Delete, Get, HttpCode, Param, Post, Put, Query } from '@nestjs/common';
import { CurrentUser, Roles } from '../auth/decorators';
import { User } from '../database/models';
import { LessonDto } from './lesson.dto';
import { ScheduleService } from './schedule.service';

@Controller('schedule')
export class ScheduleController {
  constructor(private readonly schedule: ScheduleService) {}

  @Get()
  findAll(@CurrentUser() user: User, @Query('scope') scope?: string) {
    return this.schedule.findFor(user, scope);
  }

  @Roles('admin')
  @Post()
  create(@Body() dto: LessonDto, @CurrentUser() admin: User) {
    return this.schedule.create(dto, admin);
  }

  @Roles('admin')
  @Put(':id')
  update(@Param('id') id: string, @Body() dto: LessonDto, @CurrentUser() admin: User) {
    return this.schedule.update(id, dto, admin);
  }

  @Roles('admin')
  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id') id: string, @CurrentUser() admin: User) {
    this.schedule.remove(id, admin);
  }
}
