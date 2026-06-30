import {
  TODO_VISIBILITY,
  type TodoEntry,
  type TodoModel,
  type TodoVisibility,
} from '@simpletodo/contracts/todos';

export const emptyTodoModel: TodoModel = {
  entries: [],
  visibility: TODO_VISIBILITY.all,
  field: '',
  uid: 0,
};

export const TodosActionType = {
  Hydrate: 'hydrate',
  UpdateField: 'update_field',
  Add: 'add',
  SetEditing: 'set_editing',
  UpdateEntry: 'update_entry',
  Delete: 'delete',
  DeleteCompleted: 'delete_completed',
  Check: 'check',
  CheckAll: 'check_all',
  SetVisibility: 'set_visibility',
} as const;

export type TodosActionType = typeof TodosActionType[keyof typeof TodosActionType];

export type TodosAction =
  | { type: typeof TodosActionType.Hydrate; model: TodoModel }
  | { type: typeof TodosActionType.UpdateField; value: string }
  | { type: typeof TodosActionType.Add; title: string }
  | { type: typeof TodosActionType.SetEditing; id: number; editing: boolean }
  | { type: typeof TodosActionType.UpdateEntry; id: number; title: string }
  | { type: typeof TodosActionType.Delete; id: number }
  | { type: typeof TodosActionType.DeleteCompleted }
  | { type: typeof TodosActionType.Check; id: number; completed: boolean }
  | { type: typeof TodosActionType.CheckAll; completed: boolean }
  | { type: typeof TodosActionType.SetVisibility; visibility: TodoVisibility };


function createEntry(description: string, id: number): TodoEntry {
  return {
    description,
    completed: false,
    editing: false,
    id,
  };
}

function mapEntry(entries: TodoEntry[], id: number, update: (entry: TodoEntry) => TodoEntry) {
  return entries.map((entry) => (entry.id === id ? update(entry) : entry));
}

export function todosReducer(state: TodoModel, action: TodosAction): TodoModel {
  switch (action.type) {
    case TodosActionType.Hydrate:
      return action.model;

    case TodosActionType.UpdateField:
      return { ...state, field: action.value };

    case TodosActionType.Add: {
      const title = action.title.trim();
      if (title.length === 0) {
        return state;
      }

      return {
        ...state,
        uid: state.uid + 1,
        field: '',
        entries: [...state.entries, createEntry(title, state.uid)],
      };
    }

    case TodosActionType.SetEditing:
      return {
        ...state,
        entries: mapEntry(state.entries, action.id, (entry) => ({
          ...entry,
          editing: action.editing,
        })),
      };

    case TodosActionType.UpdateEntry:
      return {
        ...state,
        entries: mapEntry(state.entries, action.id, (entry) => ({
          ...entry,
          description: action.title,
        })),
      };

    case TodosActionType.Delete:
      return {
        ...state,
        entries: state.entries.filter((entry) => entry.id !== action.id),
      };

    case TodosActionType.DeleteCompleted:
      return {
        ...state,
        entries: state.entries.filter((entry) => !entry.completed),
      };

    case TodosActionType.Check:
      return {
        ...state,
        entries: mapEntry(state.entries, action.id, (entry) => ({
          ...entry,
          completed: action.completed,
        })),
      };

    case TodosActionType.CheckAll:
      return {
        ...state,
        entries: state.entries.map((entry) => ({ ...entry, completed: action.completed })),
      };

    case TodosActionType.SetVisibility:
      return { ...state, visibility: action.visibility };

    default: {
      const _exhaustive: never = action;
      return _exhaustive;
    }
  }
}
