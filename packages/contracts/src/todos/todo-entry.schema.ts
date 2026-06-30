import { z } from 'zod';

export const TodoEntryDbSchema = z.object({
  id: z.number().int().nonnegative(),
  description: z.string(),
  completed: z.boolean(),
});

export type TodoEntryDb = z.infer<typeof TodoEntryDbSchema>;

export const TodoEntrySchema = TodoEntryDbSchema.extend({
  editing: z.boolean(),
});

export type TodoEntry = z.infer<typeof TodoEntrySchema>;
