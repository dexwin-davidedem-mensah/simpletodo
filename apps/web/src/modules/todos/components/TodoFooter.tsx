import type { ReactNode } from 'react';
import type { TodoVisibility } from '@simpletodo/contracts/todos';

type TodoFooterProps = {
  itemsLeft: number;
  visibility: TodoVisibility;
  completedCount: number;
  hasEntries: boolean;
  onClearCompleted: () => void;
  filters: Array<{ visibility: TodoVisibility; label: string }>;
  renderFilterLink: (
    visibility: TodoVisibility,
    label: string,
    selected: boolean,
  ) => ReactNode;
};

export function TodoFooter({
  itemsLeft,
  visibility,
  completedCount,
  hasEntries,
  onClearCompleted,
  filters,
  renderFilterLink,
}: TodoFooterProps) {
  if (!hasEntries) {
    return null;
  }

  const itemLabel = itemsLeft === 1 ? ' item' : ' items';

  return (
    <footer className="footer">
      <span className="todo-count">
        <strong>{itemsLeft}</strong>
        {itemLabel} left
      </span>
      <ul className="filters">
        {filters.map((filter) => (
          <li key={filter.visibility}>
            {renderFilterLink(filter.visibility, filter.label, filter.visibility === visibility)}
          </li>
        ))}
      </ul>
      <span className="footer-actions">
        {completedCount > 0 ? (
          <button type="button" className="clear-completed" onClick={onClearCompleted}>
            Clear completed ({completedCount})
          </button>
        ) : null}
      </span>
    </footer>
  );
}
