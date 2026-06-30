import type { ReactNode } from 'react';
import type { TodoEntry } from '@simpletodo/contracts/todos';

type TodoListProps = {
  entries: TodoEntry[];
  allCompleted: boolean;
  hasEntries: boolean;
  onToggleAll: (completed: boolean) => void;
  renderEntry: (entry: TodoEntry) => ReactNode;
};

export function TodoList({
  entries,
  allCompleted,
  hasEntries,
  onToggleAll,
  renderEntry,
}: TodoListProps) {
  if (!hasEntries) {
    return null;
  }

  return (
    <section className="main">
      <input
        id="toggle-all"
        className="toggle-all"
        type="checkbox"
        checked={allCompleted}
        aria-label="Mark all as complete"
        onChange={() => onToggleAll(!allCompleted)}
      />
      <label htmlFor="toggle-all">Mark all as complete</label>
      <ul className="todo-list">{entries.map((entry) => renderEntry(entry))}</ul>
    </section>
  );
}
