import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import * as schema from './schema';

export type AppDb = ReturnType<typeof createDb>;

export function createDb({ databasePath }: { databasePath: string }) {
  const sqlite = new Database(databasePath);
  sqlite.pragma('journal_mode = WAL');
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS todos (
      id INTEGER PRIMARY KEY,
      description TEXT NOT NULL,
      completed INTEGER NOT NULL DEFAULT 0
    );
  `);

  return drizzle(sqlite, { schema });
}

export function createMemoryDb() {
  const sqlite = new Database(':memory:');
  sqlite.exec(`
    CREATE TABLE todos (
      id INTEGER PRIMARY KEY,
      description TEXT NOT NULL,
      completed INTEGER NOT NULL DEFAULT 0
    );
  `);

  return drizzle(sqlite, { schema });
}
