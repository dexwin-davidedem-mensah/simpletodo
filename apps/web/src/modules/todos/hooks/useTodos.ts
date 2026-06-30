import { useQuery, useQueryClient, type QueryClientConfig } from '@tanstack/react-query';
import { useEffect, useReducer, useRef } from 'react';
import {
  entriesFromApi,
  TODO_VISIBILITY,
  type ListTodosResponse,
  type TodoModel,
  type TodoVisibility,
} from '@simpletodo/contracts/todos';
import {
  checkAllTodos,
  createTodo,
  deleteCompletedTodos,
  deleteTodo,
  listTodos,
  updateTodo,
} from '@/modules/todos/adapters/todos.api';
import { TODOS_API_ERROR, type TodosApiError } from '@/modules/todos/todos.errors';
import { emptyTodoModel, TodosActionType, todosReducer, type TodosAction } from '@/modules/todos/flows/todos.reducer';
import { toast } from 'sonner';

export const TodoStatusTypes = {
  Loading: 'loading',
  Loaded: 'loaded',
  Error: 'error',
} as const;

export type TodoStatusType = typeof TodoStatusTypes[keyof typeof TodoStatusTypes];

export type TodosStatus =
  | { status: typeof TodoStatusTypes.Loading }
  | { status: typeof TodoStatusTypes.Error; message: string }
  | {
    status: typeof TodoStatusTypes.Loaded;
    model: TodoModel;
    dispatch: (action: TodosAction) => void;
    setVisibility: (visibility: TodoVisibility) => void;
  };

const TODOS_QUERY_KEY = ['todos'] as const;

function mapApiError(error: TodosApiError): string {
  switch (error.type) {
    case TODOS_API_ERROR.requestFailed:
      return error.message;
    case TODOS_API_ERROR.invalidResponse:
      return error.message ?? 'Todo API returned an invalid response.';
    case TODOS_API_ERROR.validationFailed:
      return error.message;
    default: {
      const _exhaustive: never = error;
      return _exhaustive;
    }
  }
}

function mergeServerModel({
  entries,
  uid,
  visibility,
  field,
}: {
  entries: TodoModel['entries'];
  uid: number;
  visibility: TodoVisibility;
  field: string;
}): TodoModel {
  return {
    entries,
    uid,
    visibility,
    field,
  };
}

export function useTodos(visibility: TodoVisibility): TodosStatus {

  const queryClient = useQueryClient();

  const query = useQuery<ListTodosResponse, TodosApiError>({
    queryKey: TODOS_QUERY_KEY,
    queryFn: async () => {
      const result = await listTodos();
      console.log("result", result);
      if (result.isErr()) {
        throw result.error;
      }
      return result.value;
    },
    retry: 1, // retry once if request fails
  });

  const [model, dispatch] = useReducer(todosReducer, emptyTodoModel);
  const modelRef = useRef(model);

  // Keep a mutable snapshot for async mutation handlers without stale closures.
  useEffect(() => {
    modelRef.current = model;
  }, [model]);

  // Hydrate reducer state when server data changes while preserving draft/editing UI state.
  useEffect(() => {
    if (!query.data) {
      return;
    }

    dispatch({
      type: TodosActionType.Hydrate,
      model: mergeServerModel({
        entries: entriesFromApi(query.data.entries).map((entry) => {
          const existing = modelRef.current.entries.find((current) => current.id === entry.id);
          if (!existing?.editing) {
            return entry;
          }

          return {
            ...entry,
            editing: true,
            description: existing.description,
          };
        }),
        uid: query.data.uid,
        visibility: modelRef.current.visibility,
        field: modelRef.current.field,
      }),
    });
  }, [query.data]);

  // Keep filter selection aligned with the active route.
  useEffect(() => {
    dispatch({ type: 'set_visibility', visibility });
  }, [visibility]);

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: TODOS_QUERY_KEY });
  };

  const runMutation = async (action: TodosAction) => {
    switch (action.type) {
      case TodosActionType.Add: {
        dispatch(action);
        const result = await createTodo({ title: action.title });
        invalidate();
        if (result.isErr()) {
          return;
        }
        toast.success('Todo added successfully');
        return;
      }
      case TodosActionType.UpdateField:
        dispatch(action);
        return;
      case TodosActionType.SetEditing:
        dispatch(action);
        return;
      case TodosActionType.UpdateEntry: {
        dispatch(action);
        const result = await updateTodo({
          id: action.id,
          description: action.title,
        });
        if (result.isErr()) {
          invalidate();
        }
        return;
      }
      case TodosActionType.Delete: {
        dispatch(action);
        const result = await deleteTodo({ id: action.id });
        if (result.isErr()) {
          invalidate();
          return;
        }
        invalidate();
        return;
      }
      case TodosActionType.DeleteCompleted: {
        dispatch(action);
        const result = await deleteCompletedTodos();
        if (result.isErr()) {
          invalidate();
          return;
        }
        invalidate();
        return;
      }
      case TodosActionType.Check: {
        dispatch(action);
        const result = await updateTodo({
          id: action.id,
          completed: action.completed,
        });
        if (result.isErr()) {
          invalidate();
        }
        return;
      }
      case TodosActionType.CheckAll: {
        dispatch(action);
        const result = await checkAllTodos({ completed: action.completed });
        if (result.isErr()) {
          invalidate();
          return;
        }
        dispatch({
          type: TodosActionType.Hydrate,
          model: mergeServerModel({
            entries: entriesFromApi(result.value.entries),
            uid: result.value.uid,
            visibility: modelRef.current.visibility,
            field: modelRef.current.field,
          }),
        });
        return;
      }
      case TodosActionType.SetVisibility:
        dispatch(action);
        return;
      case TodosActionType.Hydrate:
        dispatch(action);
        return;
      default: {
        const _exhaustive: never = action;
        return _exhaustive;
      }
    }
  };

  if (query.isPending) {
    return { status: 'loading' };
  }

  if (query.isError) {
    const error = query.error;
    if (typeof error === 'object' && error !== null && 'type' in error) {
      return { status: 'error', message: mapApiError(error as TodosApiError) };
    }

    return { status: 'error', message: 'Unable to load todos.' };
  }

  return {
    status: 'loaded',
    model: { ...model, visibility },
    dispatch: (action) => {
      void runMutation(action);
    },
    setVisibility: (nextVisibility) => {
      dispatch({ type: 'set_visibility', visibility: nextVisibility });
    },
  };

}

export const todosQueryKeys = {
  all: TODOS_QUERY_KEY,
};

export function emptyTodosModelForTests(): TodoModel {
  return {
    ...emptyTodoModel,
    visibility: TODO_VISIBILITY.all,
  };
}
