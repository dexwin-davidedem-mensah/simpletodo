import { describe, expect, it } from 'vitest';
import { ok } from 'neverthrow';
import { ListTodosResponseSchema } from '@simpletodo/contracts/todos';
import { listTodos } from '@/modules/todos/adapters/todos.api';

describe('todos.api', () => {
  it('given valid list response when parsing then accepts payload', () => {
    const parsed = ListTodosResponseSchema.safeParse({
      entries: [{ id: 0, description: 'Test', completed: false }],
      uid: 1,
    });

    expect(parsed.success).toBe(true);
  });

  it('given listTodos export when imported then is a function', () => {
    expect(typeof listTodos).toBe('function');
    expect(ok({ entries: [], uid: 0 }).isOk()).toBe(true);
  });
});
