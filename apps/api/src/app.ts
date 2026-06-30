import cors from '@fastify/cors';
import Fastify from 'fastify';
import type { ApiConfig } from './config';
import { createDb } from './db/client';
import { createTodosRepository } from './modules/todos/todos.repository';
import { registerTodosRoutes } from './modules/todos/todos.route';
import { createTodosService } from './modules/todos/todos.service';

export type AppDeps = {
  config: ApiConfig;
  db: ReturnType<typeof createDb>;
  todosService: ReturnType<typeof createTodosService>;
};

export function buildDeps(config: ApiConfig): AppDeps {
  const db = createDb({ databasePath: config.databasePath });
  const todosRepository = createTodosRepository(db);
  const todosService = createTodosService({ repository: todosRepository });

  return { config, db, todosService };
}

export async function buildApp(deps: AppDeps) {
  const app = Fastify({ logger: false });

  await app.register(cors, {
    origin: deps.config.corsOrigin,
  });

  registerTodosRoutes(app, deps.todosService);

  return app;
}

export async function buildTestApp() {
  const { createMemoryDb } = await import('./db/client');
  const db = createMemoryDb();
  const todosRepository = createTodosRepository(db);
  const todosService = createTodosService({ repository: todosRepository });
  const config: ApiConfig = {
    host: '127.0.0.1',
    port: 0,
    databasePath: ':memory:',
    corsOrigin: '*',
  };

  const app = await buildApp({ config, db, todosService });
  return { app, todosService };
}
