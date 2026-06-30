import { z } from 'zod';
import { TodoEntryDbSchema } from './todo-entry.schema';

export const ListTodosResponseSchema = z.object({
  entries: z.array(TodoEntryDbSchema),
  uid: z.number().int().nonnegative(),
});

export type ListTodosResponse = z.infer<typeof ListTodosResponseSchema>;
