import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { User } from '../database/models';

@Injectable()
export class JournalService {
  constructor(private readonly db: DatabaseService) {}

  /** Добавляет запись в журнал. Сохранение на диск делает вызывающий код */
  add(user: User, action: string): void {
    this.db.data.journal.unshift({
      id: this.db.newId(),
      at: new Date().toISOString(),
      userName: user.fullName,
      action,
    });
    this.db.data.journal.splice(200);
  }
}
