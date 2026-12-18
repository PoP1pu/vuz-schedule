import { Module } from '@nestjs/common';
import { GroupsController } from './groups.controller';
import { UsersController } from './users.controller';

@Module({ controllers: [UsersController, GroupsController] })
export class UsersModule {}
