import { err, ok, type Result } from 'neverthrow';
import {
  CheckAllTodosRequestSchema,
  CreateTodoRequestSchema,
  DeleteTodosByVisibilityBodySchema,
  DeleteTodosByVisibilityResponseSchema,
  ListTodosResponseSchema,
  TodoEntryResponseSchema,
  TODO_VISIBILITY,
  UpdateTodoRequestSchema,
  type ListTodosResponse,
  type TodoEntryDb,
} from '@simpletodo/contracts/todos';
import {
  invalidResponseError,
  requestFailedError,
  validationFailedError,
  type TodosApiError,
} from '@/modules/todos/todos.errors';

const API_BASE = '/api/todos';

type ApiErrorBody = {
  message?: string;
  details?: Record<string, string>;
};

async function readErrorMessage(response: Response): Promise<string> {
  try {
    const body = (await response.json()) as ApiErrorBody;
    return body.message ?? 'Request failed.';
  } catch {
    return 'Request failed.';
  }
}

async function requestJson<T>({
  path,
  init,
  schema,
}: {
  path: string;
  init?: RequestInit;
  schema: { safeParse: (value: unknown) => { success: true; data: T } | { success: false } };
}): Promise<Result<T, TodosApiError>> {
  try {
    const response = await fetch(path, init);
    if (!response.ok) {
      const message = await readErrorMessage(response);
      return err(requestFailedError(message));
    }

    if (response.status === 204) {
      const parsed = schema.safeParse(undefined);
      if (!parsed.success) {
        return err(invalidResponseError());
      }
      return ok(parsed.data);
    }

    const data: unknown = await response.json();
    const parsed = schema.safeParse(data);
    if (!parsed.success) {
      return err(invalidResponseError());
    }

    return ok(parsed.data);
  } catch {
    return err(requestFailedError('Unable to reach the todo API.'));
  }
}

export async function listTodos(): Promise<Result<ListTodosResponse, TodosApiError>> {
  return requestJson({
    path: API_BASE,
    schema: ListTodosResponseSchema,
  });
}

export async function createTodo({
  title,
}: {
  title: string;
}): Promise<Result<TodoEntryDb, TodosApiError>> {
  const parsed = CreateTodoRequestSchema.safeParse({ title });
  if (!parsed.success) {
    return err(validationFailedError('Title is required.'));
  }

  const result = await requestJson({
    path: API_BASE,
    init: {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(parsed.data),
    },
    schema: TodoEntryResponseSchema,
  });

  if (result.isErr()) {
    return err(result.error);
  }

  return ok(result.value.entry);
}

export async function updateTodo({
  id,
  description,
  completed,
}: {
  id: number;
  description?: string;
  completed?: boolean;
}): Promise<Result<TodoEntryDb, TodosApiError>> {
  const parsed = UpdateTodoRequestSchema.safeParse({ description, completed });
  if (!parsed.success) {
    return err(validationFailedError('Invalid todo update.'));
  }

  const result = await requestJson({
    path: `${API_BASE}/${id}`,
    init: {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(parsed.data),
    },
    schema: TodoEntryResponseSchema,
  });

  if (result.isErr()) {
    return err(result.error);
  }

  return ok(result.value.entry);
}

export async function deleteTodo({ id }: { id: number }): Promise<Result<void, TodosApiError>> {
  return requestJson({
    path: `${API_BASE}/${id}`,
    init: { method: 'DELETE' },
    schema: {
      safeParse(value: unknown) {
        if (value === undefined) {
          return { success: true as const, data: undefined };
        }
        return { success: false as const };
      },
    },
  });
}

export async function deleteCompletedTodos(): Promise<Result<void, TodosApiError>> {
  const body = DeleteTodosByVisibilityBodySchema.safeParse({
    visibility: TODO_VISIBILITY.completed,
  });
  if (!body.success) {
    return err(validationFailedError('Invalid bulk delete request.'));
  }

  const result = await requestJson({
    path: `${API_BASE}?bulk=true`,
    init: {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body.data),
    },
    schema: DeleteTodosByVisibilityResponseSchema,
  });

  if (result.isErr()) {
    return err(result.error);
  }

  return ok(undefined);
}

export async function checkAllTodos({
  completed,
}: {
  completed: boolean;
}): Promise<Result<ListTodosResponse, TodosApiError>> {
  const parsed = CheckAllTodosRequestSchema.safeParse({ completed });
  if (!parsed.success) {
    return err(validationFailedError('Invalid check-all request.'));
  }

  return requestJson({
    path: `${API_BASE}/check-all`,
    init: {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(parsed.data),
    },
    schema: ListTodosResponseSchema,
  });
}

export async function resetTodos(): Promise<Result<void, TodosApiError>> {
  return requestJson({
    path: `${API_BASE}/reset`,
    init: { method: 'DELETE' },
    schema: {
      safeParse(value: unknown) {
        if (value === undefined) {
          return { success: true as const, data: undefined };
        }
        return { success: false as const };
      },
    },
  });
}
