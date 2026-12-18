import { Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'fs';
import { dirname, join } from 'path';
import { Db } from './models';
import { createSeed } from './seed';

/** Файловая БД: db.json читается в память при старте, изменения пишутся на диск */
@Injectable()
export class DatabaseService {
  private readonly file = process.env.DB_FILE || join(__dirname, '..', '..', 'data', 'db.json');
  readonly data: Db;

  constructor() {
    if (existsSync(this.file)) {
      this.data = JSON.parse(readFileSync(this.file, 'utf8'));
    } else {
      this.data = createSeed();
      this.save();
    }
  }

  save(): void {
    mkdirSync(dirname(this.file), { recursive: true });
    // Пишем во временный файл и переименовываем, чтобы не испортить базу при сбое
    writeFileSync(`${this.file}.tmp`, JSON.stringify(this.data, null, 2));
    renameSync(`${this.file}.tmp`, this.file);
  }

  newId(): string {
    return randomUUID();
  }
}
