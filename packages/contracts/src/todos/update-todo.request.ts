import { z } from 'zod';

export const UpdateTodoRequestSchema = z
  .object({
    description: z.string().trim().min(1).optional(),
    completed: z.boolean().optional(),
  })
  .refine((value) => value.description !== undefined || value.completed !== undefined, {
    message: 'At least one field must be provided.',
  });

export type UpdateTodoRequest = z.infer<typeof UpdateTodoRequestSchema>;
