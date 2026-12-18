import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { DatabaseModule } from './database/database.module';
import { JournalModule } from './journal/journal.module';
import { RequestsModule } from './requests/requests.module';
import { ScheduleModule } from './schedule/schedule.module';
import { UsersModule } from './users/users.module';
import { WorkloadModule } from './workload/workload.module';

@Module({
  imports: [
    DatabaseModule,
    JournalModule,
    AuthModule,
    UsersModule,
    WorkloadModule,
    ScheduleModule,
    RequestsModule,
  ],
})
export class AppModule {}
