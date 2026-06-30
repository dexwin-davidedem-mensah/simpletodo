import { resolve } from 'node:path';
import { loadEnvFile } from 'node:process';
import { z } from 'zod';

const envFilePath = resolve(import.meta.dirname, '../.env');

try {
  loadEnvFile(envFilePath);
} catch (error) {
  const code = (error as NodeJS.ErrnoException).code;
  if (code !== 'ENOENT') {
    throw error;
  }
}

const EnvSchema = z.object({
  PORT: z.coerce.number().int().positive(),
  HOST: z.string().min(1),
  DATABASE_URL: z.string().min(1),
  CORS_ORIGIN: z.string().url(),
});

const result = EnvSchema.safeParse(process.env);

if (!result.success) {
  console.error('Invalid environment variables:');
  for (const [key, messages] of Object.entries(result.error.flatten().fieldErrors)) {
    console.error(`  ${key}: ${messages?.join(', ')}`);
  }
  process.exit(1);
}

export const env = result.data;
