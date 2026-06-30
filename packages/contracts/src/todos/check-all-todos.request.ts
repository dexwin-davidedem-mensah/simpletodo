import { z } from 'zod';

export const CheckAllTodosRequestSchema = z.object({
  completed: z.boolean(),
});

export type CheckAllTodosRequest = z.infer<typeof CheckAllTodosRequestSchema>;
