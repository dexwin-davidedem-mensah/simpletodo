import { z } from 'zod';
import { TodoEntryDbSchema } from './todo-entry.schema';

export const TodoEntryResponseSchema = z.object({
  entry: TodoEntryDbSchema,
});

export type TodoEntryResponse = z.infer<typeof TodoEntryResponseSchema>;
