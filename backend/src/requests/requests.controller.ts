import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { CurrentUser, Roles } from '../auth/decorators';
import { User } from '../database/models';
import { CreateRequestDto, ReviewRequestDto } from './dto';
import { RequestsService } from './requests.service';

@Controller('requests')
export class RequestsController {
  constructor(private readonly requests: RequestsService) {}

  @Roles('admin', 'teacher')
  @Get()
  findAll(@CurrentUser() user: User) {
    return this.requests.findFor(user);
  }

  @Roles('teacher')
  @Post()
  create(@Body() dto: CreateRequestDto, @CurrentUser() teacher: User) {
    return this.requests.create(dto, teacher);
  }

  @Roles('admin')
  @Patch(':id')
  review(@Param('id') id: string, @Body() dto: ReviewRequestDto, @CurrentUser() admin: User) {
    return this.requests.review(id, dto, admin);
  }
}
