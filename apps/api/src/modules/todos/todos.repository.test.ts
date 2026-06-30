import { describe, expect, it } from 'vitest';
import { createMemoryDb } from '../../db/client';
import { createTodosRepository } from './todos.repository';

describe('todos.repository', () => {
  it('given empty store when listing then returns empty entries and uid 0', () => {
    const repository = createTodosRepository(createMemoryDb());
    const result = repository.list();

    expect(result.isOk()).toBe(true);
    if (result.isOk()) {
      expect(result.value).toEqual({ entries: [], uid: 0 });
    }
  });

  it('given created todo when listing then returns persisted entry', () => {
    const repository = createTodosRepository(createMemoryDb());
    repository.create({ id: 0, description: 'Write tests' });

    const result = repository.list();
    expect(result.isOk()).toBe(true);
    if (result.isOk()) {
      expect(result.value.entries).toEqual([
        { id: 0, description: 'Write tests', completed: false },
      ]);
      expect(result.value.uid).toBe(1);
    }
  });
});
