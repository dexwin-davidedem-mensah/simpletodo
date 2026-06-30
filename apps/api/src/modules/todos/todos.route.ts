import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import {
  CheckAllTodosRequestSchema,
  CreateTodoRequestSchema,
  DeleteTodosBulkQuerySchema,
  DeleteTodosByVisibilityBodySchema,
  DeleteTodosByVisibilityResponseSchema,
  ListTodosResponseSchema,
  TodoEntryResponseSchema,
  UpdateTodoRequestSchema,
} from '@simpletodo/contracts/todos';
import { toApiErrorBody } from '../../lib/infrastructure.errors';
import { validateResponse } from '../../lib/validate-response';
import { INFRASTRUCTURE_ERROR } from '../../lib/infrastructure.errors';
import { TODOS_ERROR } from './todos.errors';
import type { TodosService, TodosServiceError } from './todos.service';

const TodoIdParamsSchema = z.object({
  id: z.coerce.number().int().nonnegative(),
});

function mapTodosError(error: TodosServiceError) {
  switch (error.type) {
    case TODOS_ERROR.notFound:
      return {
        statusCode: 404 as const,
        body: toApiErrorBody({
          error: 'not_found',
          message: `Todo ${error.id} was not found.`,
        }),
      };
    case TODOS_ERROR.invalidTitle:
      return {
        statusCode: 400 as const,
        body: toApiErrorBody({
          error: 'validation_error',
          message: 'What needs to be done?',
          details: { title: 'What needs to be done?' },
        }),
      };
    case TODOS_ERROR.invalidUpdate:
      return {
        statusCode: 400 as const,
        body: toApiErrorBody({
          error: 'validation_error',
          message: 'Invalid todo update payload.',
        }),
      };
    case INFRASTRUCTURE_ERROR.serviceUnavailable:
      return {
        statusCode: 503 as const,
        body: toApiErrorBody({
          error: 'service_unavailable',
          message: 'Todo service is temporarily unavailable.',
        }),
      };
    default: {
      const _exhaustive: never = error;
      return _exhaustive;
    }
  }
}

export function registerTodosRoutes(app: FastifyInstance, service: TodosService) {
  app.get('/api/todos', async (_request, reply) => {
    const result = service.list();
    if (result.isErr()) {
      const mapped = mapTodosError(result.error);
      return reply.status(mapped.statusCode).send(mapped.body);
    }

    const payload = validateResponse({
      schema: ListTodosResponseSchema,
      data: result.value,
    });

    return reply.status(200).send(payload);
  });  

  app.post('/api/todos', async (request, reply) => {
    const parsed = CreateTodoRequestSchema.safeParse(request.body);

    // check the validation message
    if (!parsed.success) {
      return reply.status(400).send(
        toApiErrorBody({
          error: 'validation_error',
          message: 'What needs to be done?',
          details: { title: 'What needs to be done?' },
        }),
      );
    }

    const result = service.create({ title: parsed.data.title });
    if (result.isErr()) {
      const mapped = mapTodosError(result.error);
      return reply.status(mapped.statusCode).send(mapped.body);
    }

    const payload = validateResponse({
      schema: TodoEntryResponseSchema,
      data: { entry: result.value },
    });

    return reply.status(201).send(payload);
  });

  app.patch('/api/todos/:id', async (request, reply) => {
    const params = TodoIdParamsSchema.safeParse(request.params);
    if (!params.success) {
      return reply.status(400).send(
        toApiErrorBody({
          error: 'validation_error',
          message: 'Todo id must be a non-negative integer.',
        }),
      );
    }

    const parsed = UpdateTodoRequestSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send(
        toApiErrorBody({
          error: 'validation_error',
          message: 'Invalid todo update payload.',
        }),
      );
    }

    const result = service.update({
      id: params.data.id,
      description: parsed.data.description,
      completed: parsed.data.completed,
    });

    if (result.isErr()) {
      const mapped = mapTodosError(result.error);
      return reply.status(mapped.statusCode).send(mapped.body);
    }

    const payload = validateResponse({
      schema: TodoEntryResponseSchema,
      data: { entry: result.value },
    });

    return reply.status(200).send(payload);
  });

  app.delete('/api/todos/:id', async (request, reply) => {
    const params = TodoIdParamsSchema.safeParse(request.params);
    if (!params.success) {
      return reply.status(400).send(
        toApiErrorBody({
          error: 'validation_error',
          message: 'Todo id must be a non-negative integer.',
        }),
      );
    }

    const result = service.delete({ id: params.data.id });
    if (result.isErr()) {
      const mapped = mapTodosError(result.error);
      return reply.status(mapped.statusCode).send(mapped.body);
    }

    return reply.status(204).send();
  });

  app.delete('/api/todos', async (request, reply) => {
    const query = DeleteTodosBulkQuerySchema.safeParse(request.query);
    if (!query.success) {
      return reply.status(400).send(
        toApiErrorBody({
          error: 'validation_error',
          message: 'Bulk delete requires query param bulk=true.',
        }),
      );
    }

    const parsed = DeleteTodosByVisibilityBodySchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send(
        toApiErrorBody({
          error: 'validation_error',
          message: 'Todo visibility is required in the request body.',
          details: { visibility: 'Must be All, Active, or Completed.' },
        }),
      );
    }

    const result = service.deleteByVisibility({ visibility: parsed.data.visibility });
    if (result.isErr()) {
      const mapped = mapTodosError(result.error);
      return reply.status(mapped.statusCode).send(mapped.body);
    }

    const payload = validateResponse({
      schema: DeleteTodosByVisibilityResponseSchema,
      data: { deletedCount: result.value },
    });

    return reply.status(200).send(payload);
  });

  app.patch('/api/todos/check-all', async (request, reply) => {
    const parsed = CheckAllTodosRequestSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send(
        toApiErrorBody({
          error: 'validation_error',
          message: 'Invalid check-all payload.',
        }),
      );
    }

    const result = service.checkAll({ completed: parsed.data.completed });
    if (result.isErr()) {
      const mapped = mapTodosError(result.error);
      return reply.status(mapped.statusCode).send(mapped.body);
    }

    const payload = validateResponse({
      schema: ListTodosResponseSchema,
      data: result.value,
    });

    return reply.status(200).send(payload);
  });

  app.delete('/api/todos/reset', async (_request, reply) => {
    const result = service.reset();
    if (result.isErr()) {
      const mapped = mapTodosError(result.error);
      return reply.status(mapped.statusCode).send(mapped.body);
    }

    return reply.status(204).send();
  });
}
