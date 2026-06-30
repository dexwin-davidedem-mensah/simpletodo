import { err, type Result } from 'neverthrow';
import {
  CheckAllTodosRequestSchema,
  CreateTodoRequestSchema,
  DeleteTodosByVisibilityBodySchema,
  UpdateTodoRequestSchema,
  type ListTodosResponse,
  type TodoEntryDb,
  type TodoVisibility,
} from '@simpletodo/contracts/todos';
import type { InfrastructureError } from '../../lib/infrastructure.errors';
import {
  invalidTitleError,
  invalidUpdateError,
  todoNotFoundError,
  type TodosError,
} from './todos.errors';
import type { TodosRepository } from './todos.repository';

export type TodosService = ReturnType<typeof createTodosService>;

export type TodosServiceError = TodosError | InfrastructureError;

export function createTodosService({ repository }: { repository: TodosRepository }) {
  return {
    list(): Result<ListTodosResponse, TodosServiceError> {
      return repository.list();
    },

    create({ title }: { title: string }): Result<TodoEntryDb, TodosServiceError> {
      const parsed = CreateTodoRequestSchema.safeParse({ title });
      if (!parsed.success) {
        return err(invalidTitleError(
          parsed.error.issues.map((i) => ({ path: i.path.join('.') || 'title', message: i.message })),
        ));
      }

      const listed = repository.list();
      if (listed.isErr()) {
        return err(listed.error);
      }

      return repository.create({
        id: listed.value.uid,
        description: parsed.data.title,
      });
    },

    update({
      id,
      description,
      completed,
    }: {
      id: number;
      description?: string;
      completed?: boolean;
    }): Result<TodoEntryDb, TodosServiceError> {
      const parsed = UpdateTodoRequestSchema.safeParse({ description, completed });
      if (!parsed.success) {
        return err(invalidUpdateError());
      }

      const listed = repository.list();
      if (listed.isErr()) {
        return err(listed.error);
      }

      const exists = listed.value.entries.some((entry) => entry.id === id);
      if (!exists) {
        return err(todoNotFoundError(id));
      }

      return repository.update({
        id,
        description: parsed.data.description,
        completed: parsed.data.completed,
      });
    },

    delete({ id }: { id: number }): Result<void, TodosServiceError> {
      const listed = repository.list();
      if (listed.isErr()) {
        return err(listed.error);
      }

      const exists = listed.value.entries.some((entry) => entry.id === id);
      if (!exists) {
        return err(todoNotFoundError(id));
      }

      return repository.delete({ id });
    },

    deleteByVisibility({
      visibility,
    }: {
      visibility: TodoVisibility;
    }): Result<number, TodosServiceError> {
      const parsed = DeleteTodosByVisibilityBodySchema.safeParse({ visibility });
      if (!parsed.success) {
        return err(invalidUpdateError());
      }

      return repository.deleteByVisibility({ visibility: parsed.data.visibility });
    },

    checkAll({ completed }: { completed: boolean }): Result<ListTodosResponse, TodosServiceError> {
      const parsed = CheckAllTodosRequestSchema.safeParse({ completed });
      if (!parsed.success) {
        return err(invalidUpdateError());
      }

      return repository.setAllCompleted({ completed: parsed.data.completed });
    },

    reset(): Result<void, TodosServiceError> {
      return repository.reset();
    },
  };
}
