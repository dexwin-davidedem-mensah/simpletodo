import { env } from './env';

export type ApiConfig = {
  host: string;
  port: number;
  databasePath: string;
  corsOrigin: string;
};

export function loadConfig(): ApiConfig {
  return {
    host: env.HOST,
    port: env.PORT,
    databasePath: env.DATABASE_URL,
    corsOrigin: env.CORS_ORIGIN,
  };
}
