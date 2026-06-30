import { z } from 'zod';
import { TodoEntrySchema, type TodoEntry, type TodoEntryDb } from './todo-entry.schema';

export const TODO_VISIBILITY = {
  all: 'All',
  active: 'Active',
  completed: 'Completed',
} as const;

export const TodoVisibilitySchema = z.enum([
  TODO_VISIBILITY.all,
  TODO_VISIBILITY.active,
  TODO_VISIBILITY.completed,
]);

export type TodoVisibility = z.infer<typeof TodoVisibilitySchema>;

export const TodoModelSchema = z.object({
  entries: z.array(TodoEntrySchema),
  field: z.string(),
  uid: z.number().int().nonnegative(),
  visibility: TodoVisibilitySchema,
});

export type TodoModel = z.infer<typeof TodoModelSchema>;

export function visibilityFromPath(path: string): TodoVisibility {
  switch (path) {
    case '/active':
      return TODO_VISIBILITY.active;
    case '/completed':
      return TODO_VISIBILITY.completed;
    default:
      return TODO_VISIBILITY.all;
  }
}

export function pathFromVisibility(visibility: TodoVisibility): string {
  switch (visibility) {
    case TODO_VISIBILITY.all:
      return '/';
    case TODO_VISIBILITY.active:
      return '/active';
    case TODO_VISIBILITY.completed:
      return '/completed';
  }
}

export function filterEntries(entries: TodoEntry[], visibility: TodoVisibility): TodoEntry[] {
  switch (visibility) {
    case TODO_VISIBILITY.all:
      return entries;
    case TODO_VISIBILITY.completed:
      return entries.filter((entry) => entry.completed);
    case TODO_VISIBILITY.active:
      return entries.filter((entry) => !entry.completed);
  }
}

export function countActive(entries: TodoEntry[]): number {
  return entries.filter((entry) => !entry.completed).length;
}

export function countCompleted(entries: TodoEntry[]): number {
  return entries.filter((entry) => entry.completed).length;
}

export function areAllCompleted(entries: TodoEntry[]): boolean {
  return entries.length > 0 && entries.every((entry) => entry.completed);
}

export function entriesFromApi(entries: TodoEntryDb[]): TodoEntry[] {
  return entries.map((entry) => ({ ...entry, editing: false }));
}
