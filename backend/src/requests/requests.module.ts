import { Module } from '@nestjs/common';
import { ScheduleModule } from '../schedule/schedule.module';
import { RequestsController } from './requests.controller';
import { RequestsService } from './requests.service';

@Module({
  imports: [ScheduleModule],
  controllers: [RequestsController],
  providers: [RequestsService],
})
export class RequestsModule {}
