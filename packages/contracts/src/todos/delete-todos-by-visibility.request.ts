import { z } from 'zod';
import { TodoVisibilitySchema } from './todo-model';

export const DeleteTodosByVisibilityBodySchema = z.object({
  visibility: TodoVisibilitySchema,
});

export type DeleteTodosByVisibilityBody = z.infer<typeof DeleteTodosByVisibilityBodySchema>;

export const DeleteTodosByVisibilityResponseSchema = z.object({
  deletedCount: z.number().int().nonnegative(),
});

export type DeleteTodosByVisibilityResponse = z.infer<
  typeof DeleteTodosByVisibilityResponseSchema
>;
