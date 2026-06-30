import { useForm } from '@tanstack/react-form';
import { useEffect, useRef, useState } from 'react';
import {
  areAllCompleted,
  countActive,
  countCompleted,
  CreateTodoRequestSchema,
  filterEntries,
  TODO_VISIBILITY,
  type TodoEntry,
  type TodoModel,
  type TodoVisibility,
} from '@simpletodo/contracts/todos';
import { TodosActionType, type TodosAction } from '@/modules/todos/flows/todos.reducer';
import { TodoStatusTypes, useTodos } from '@/modules/todos/hooks/useTodos';
import { TodoAppView } from '@/modules/todos/views/TodoAppView';
import { TodoInput } from '@/modules/todos/components/TodoInput';
import { TodoList } from '@/modules/todos/components/TodoList';
import { TodoFooter } from '../components/TodoFooter';
import { z } from 'zod';
import { toast } from 'sonner';

export function TodosFlow() {
  const [visibility, setVisibility] = useState<TodoVisibility>(TODO_VISIBILITY.all);

  const status = useTodos(visibility);

  switch (status.status) {
    case TodoStatusTypes.Loading:
      return (
        <div className="todomvc-wrapper">
          <p className="info">Fetching todos…</p>
        </div>
      );

    case TodoStatusTypes.Error:
      return (
        <div className="todomvc-wrapper" role="alert">
          <p className="info">{status.message}</p>
        </div>
      );

    case TodoStatusTypes.Loaded:
      return (
        <LoadedTodosFlow
          visibility={visibility}
          onFilterChange={setVisibility}
          model={status.model}
          dispatch={status.dispatch}
        />
      );

    default: {
      const _exhaustive: never = status;
      return _exhaustive;
    }
  }
}


type LoadedTodosFlowProps = {
  visibility: TodoVisibility;
  onFilterChange: (visibility: TodoVisibility) => void;
  model: TodoModel;
  dispatch: (action: TodosAction) => void;
};

function LoadedTodosFlow({ visibility, onFilterChange, model, dispatch }: LoadedTodosFlowProps) {
  const newTodoForm = useForm({
    defaultValues: { title: model.field },
    onSubmit: ({ value }) => {
      const request = { title: value.title };
      const parsed = CreateTodoRequestSchema.safeParse(request);
      if (!parsed.success) {
        toast.error(parsed.error.issues[0]?.message);
        return;
      }

      dispatch({ type: TodosActionType.Add, title: parsed.data.title });
      newTodoForm.reset({ title: '' });
    },
  });

  const visibleEntries = filterEntries(model.entries, visibility);
  const itemsLeft = countActive(model.entries);
  const completedCount = countCompleted(model.entries);
  const allCompleted = areAllCompleted(model.entries);

  return (
    <TodoAppView
      input={
        <newTodoForm.Field name="title">
          {(field) => (
            <TodoInput
              value={field.state.value}
              onChange={(value) => {
                field.handleChange(value);
                dispatch({ type: 'update_field', value });
              }}
              onSubmit={() => {
                void newTodoForm.handleSubmit();
              }}
              validationMessage={
                field.state.meta.isTouched && field.state.value.trim().length === 0
                  ? 'Title is required.'
                  : undefined
              }
            />
          )}
        </newTodoForm.Field>
      }
      list={
        <TodoList
          entries={visibleEntries}
          allCompleted={allCompleted}
          hasEntries={model.entries.length > 0}
          onToggleAll={(completed) => dispatch({ type: 'check_all', completed })}
          renderEntry={(entry) => (
            <TodoEntryEditor
              key={entry.id}
              entry={entry}
              dispatch={dispatch}
            />
          )}
        />
      }
      footer={
        <TodoFooter
          itemsLeft={itemsLeft}
          visibility={visibility}
          completedCount={completedCount}
          hasEntries={model.entries.length > 0}
          onClearCompleted={() => dispatch({ type: 'delete_completed' })}
          renderFilterLink={(filter, label, selected) => (
            <button
              type="button"
              className={selected ? 'selected' : undefined}
              aria-pressed={selected}
              onClick={() => onFilterChange(filter)}
            >
              {label}
            </button>
          )}
          filters={[
            { visibility: TODO_VISIBILITY.all, label: 'All' },
            { visibility: TODO_VISIBILITY.active, label: 'Active' },
            { visibility: TODO_VISIBILITY.completed, label: 'Completed' },
          ]}
        />
      }
    />
  );
}

type TodoEntryEditorProps = {
  entry: TodoEntry;
  dispatch: (action: TodosAction) => void;
};

function TodoEntryEditor({ entry, dispatch }: TodoEntryEditorProps) {
  const editInputRef = useRef<HTMLInputElement>(null);
  const editForm = useForm({
    defaultValues: { title: entry.description },
    onSubmit: ({ value }) => {
      dispatch({ type: 'update_entry', id: entry.id, title: value.title });
      dispatch({ type: 'set_editing', id: entry.id, editing: false });
    },
  });

  // Focus the inline editor when a todo enters editing mode.
  useEffect(() => {
    if (entry.editing) {
      editInputRef.current?.focus();
    }
  }, [entry.editing]);

  return (
    <li className={`${entry.completed ? 'completed' : ''} ${entry.editing ? 'editing' : ''}`.trim()}>
      <div className="view">
        <input
          className="toggle"
          type="checkbox"
          checked={entry.completed}
          aria-label={`Mark "${entry.description}" complete`}
          onChange={() =>
            dispatch({ type: 'check', id: entry.id, completed: !entry.completed })
          }
        />
        <label
          onDoubleClick={() => dispatch({ type: 'set_editing', id: entry.id, editing: true })}
        >
          {entry.description}
        </label>
        <button
          type="button"
          className="destroy"
          aria-label={`Delete "${entry.description}"`}
          onClick={() => dispatch({ type: 'delete', id: entry.id })}
        />
      </div>
      <editForm.Field name="title">
        {(field) => (
          <input
            ref={editInputRef}
            className="edit"
            value={field.state.value}
            id={`todo-${entry.id}`}
            name="title"
            onChange={(event) => field.handleChange(event.target.value)}
            onBlur={() => {
              void editForm.handleSubmit();
            }}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault();
                void editForm.handleSubmit();
              }
              if (event.key === 'Escape') {
                dispatch({ type: 'set_editing', id: entry.id, editing: false });
              }
            }}
          />
        )}
      </editForm.Field>
    </li>
  );
}
