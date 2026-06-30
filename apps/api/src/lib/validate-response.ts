import type { z } from 'zod';

export function validateResponse<T>({
  schema,
  data,
}: {
  schema: z.ZodType<T>;
  data: unknown;
}): T {
  const parsed = schema.safeParse(data);
  if (!parsed.success) {
    throw new Error('Response validation failed.');
  }

  return parsed.data;
}
