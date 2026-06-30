import { z } from 'zod';

export const DeleteTodosBulkQuerySchema = z.object({
  bulk: z.literal('true'),
});

export type DeleteTodosBulkQuery = z.infer<typeof DeleteTodosBulkQuerySchema>;
