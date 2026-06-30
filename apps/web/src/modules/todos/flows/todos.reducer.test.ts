import { describe, expect, it } from 'vitest';
import { TODO_VISIBILITY } from '@simpletodo/contracts/todos';
import { emptyTodoModel, todosReducer } from '@/modules/todos/flows/todos.reducer';

describe('todosReducer', () => {
  it('given empty field when add then keeps entries unchanged', () => {
    const next = todosReducer(emptyTodoModel, { type: 'add', title: '   ' });

    expect(next.entries).toEqual([]);
    expect(next.uid).toBe(0);
  });

  it('given title when add then appends entry and clears field', () => {
    const next = todosReducer(emptyTodoModel, { type: 'add', title: 'Buy milk' });

    expect(next.field).toBe('');
    expect(next.uid).toBe(1);
    expect(next.entries).toEqual([
      {
        id: 0,
        description: 'Buy milk',
        completed: false,
        editing: false,
      },
    ]);
  });

  it('given entries when check toggles completion for matching id', () => {
    const state = todosReducer(emptyTodoModel, { type: 'add', title: 'Task' });
    const next = todosReducer(state, { type: 'check', id: 0, completed: true });

    expect(next.entries[0]?.completed).toBe(true);
  });

  it('given entries when check_all then sets every entry completed state', () => {
    const withTwo = todosReducer(
      todosReducer(emptyTodoModel, { type: 'add', title: 'One' }),
      { type: 'add', title: 'Two' },
    );
    const next = todosReducer(withTwo, { type: 'check_all', completed: true });

    expect(next.entries.every((entry) => entry.completed)).toBe(true);
  });

  it('given completed entries when delete_completed then removes them', () => {
    const checked = todosReducer(
      todosReducer(emptyTodoModel, { type: 'add', title: 'Done' }),
      { type: 'check', id: 0, completed: true },
    );
    const withActive = todosReducer(checked, { type: 'add', title: 'Open' });
    const next = todosReducer(withActive, { type: 'delete_completed' });

    expect(next.entries).toEqual([
      expect.objectContaining({ description: 'Open', completed: false }),
    ]);
  });

  it('given visibility when set_visibility then updates filter state', () => {
    const next = todosReducer(emptyTodoModel, {
      type: 'set_visibility',
      visibility: TODO_VISIBILITY.active,
    });

    expect(next.visibility).toBe(TODO_VISIBILITY.active);
  });
});
