import { z } from 'zod';

export const CreateTodoRequestSchema = z.object({
  title: z.string().trim().min(1, 'Title is required.'),
});

export type CreateTodoRequest = z.infer<typeof CreateTodoRequestSchema>;
