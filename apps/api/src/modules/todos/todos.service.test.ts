import { describe, expect, it } from 'vitest';
import { createMemoryDb } from '../../db/client';
import { createTodosRepository } from './todos.repository';
import { createTodosService } from './todos.service';
import { TODOS_ERROR } from './todos.errors';

describe('todos.service', () => {
  it('given blank title when creating then returns invalid title error', () => {
    const service = createTodosService({
      repository: createTodosRepository(createMemoryDb()),
    });

    const result = service.create({ title: '   ' });
    expect(result.isErr()).toBe(true);
    if (result.isErr()) {
      expect(result.error.type).toBe(TODOS_ERROR.invalidTitle);
      if (result.error.type === TODOS_ERROR.invalidTitle) {
        expect(result.error.issues).toEqual([
          { path: 'title', message: 'Title is required.' },
        ]);
      }
    }
  });

  it('given missing todo when updating then returns not found error', () => {
    const service = createTodosService({
      repository: createTodosRepository(createMemoryDb()),
    });

    const result = service.update({ id: 99, completed: true });
    expect(result.isErr()).toBe(true);
    if (result.isErr()) {
      expect(result.error).toEqual({ type: TODOS_ERROR.notFound, id: 99 });
    }
  });
});
