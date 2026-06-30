import { asc, eq } from 'drizzle-orm';
import { err, ok, type Result } from 'neverthrow';
import {
  TODO_VISIBILITY,
  TodoEntryDbSchema,
  type TodoEntryDb,
  type ListTodosResponse,
  type TodoVisibility,
} from '@simpletodo/contracts/todos';
import type { AppDb } from '../../db/client';
import { todos, type TodoRow } from '../../db/schema';
import { serviceUnavailableError, type InfrastructureError } from '../../lib/infrastructure.errors';

export type TodosRepository = ReturnType<typeof createTodosRepository>;

function toTodoEntry(row: TodoRow): TodoEntryDb {
  return TodoEntryDbSchema.parse({
    id: row.id,
    description: row.description,
    completed: row.completed,
  });
}

export function createTodosRepository(db: AppDb) {
  return {
    withTransaction(_tx: AppDb) {
      return createTodosRepository(_tx);
    },

    list(): Result<ListTodosResponse, InfrastructureError> {
      try {
        const rows = db.select().from(todos).orderBy(asc(todos.id)).all();
        const entries = rows.map(toTodoEntry);
        const maxId = entries.reduce((max, entry) => Math.max(max, entry.id), -1);

        return ok({
          entries,
          uid: maxId + 1,
        });
      } catch {
        return err(serviceUnavailableError());
      }
    },

    create({ description, id }: { description: string; id: number }): Result<TodoEntryDb, InfrastructureError> {
      try {
        db.insert(todos)
          .values({ id, description, completed: false })
          .run();

        const row = db.select().from(todos).where(eq(todos.id, id)).get();
        if (!row) {
          return err(serviceUnavailableError());
        }

        return ok(toTodoEntry(row));
      } catch {
        return err(serviceUnavailableError());
      }
    },

    update({
      id,
      description,
      completed,
    }: {
      id: number;
      description?: string;
      completed?: boolean;
    }): Result<TodoEntryDb, InfrastructureError> {
      try {
        const existing = db.select().from(todos).where(eq(todos.id, id)).get();
        if (!existing) {
          return err(serviceUnavailableError());
        }

        db.update(todos)
          .set({
            ...(description !== undefined ? { description } : {}),
            ...(completed !== undefined ? { completed } : {}),
          })
          .where(eq(todos.id, id))
          .run();

        const row = db.select().from(todos).where(eq(todos.id, id)).get();
        if (!row) {
          return err(serviceUnavailableError());
        }

        return ok(toTodoEntry(row));
      } catch {
        return err(serviceUnavailableError());
      }
    },

    delete({ id }: { id: number }): Result<void, InfrastructureError> {
      try {
        db.delete(todos).where(eq(todos.id, id)).run();
        return ok(undefined);
      } catch {
        return err(serviceUnavailableError());
      }
    },

    deleteByVisibility({ visibility }: { visibility: TodoVisibility }): Result<number, InfrastructureError> {
      try {
        let rowsToDelete;

        switch (visibility) {
          case TODO_VISIBILITY.completed:
            rowsToDelete = db.select().from(todos).where(eq(todos.completed, true)).all();
            db.delete(todos).where(eq(todos.completed, true)).run();
            break;
          case TODO_VISIBILITY.active:
            rowsToDelete = db.select().from(todos).where(eq(todos.completed, false)).all();
            db.delete(todos).where(eq(todos.completed, false)).run();
            break;
          case TODO_VISIBILITY.all:
            rowsToDelete = db.select().from(todos).all();
            db.delete(todos).run();
            break;
          default: {
            const _exhaustive: never = visibility;
            return _exhaustive;
          }
        }

        return ok(rowsToDelete.length);
      } catch {
        return err(serviceUnavailableError());
      }
    },

    setAllCompleted({ completed }: { completed: boolean }): Result<ListTodosResponse, InfrastructureError> {
      try {
        db.update(todos).set({ completed }).run();
        return this.list();
      } catch {
        return err(serviceUnavailableError());
      }
    },

    reset(): Result<void, InfrastructureError> {
      try {
        db.delete(todos).run();
        return ok(undefined);
      } catch {
        return err(serviceUnavailableError());
      }
    },
  };
}
