import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { buildTestApp } from '../../app';

describe('todos.route integration', () => {
  let app: Awaited<ReturnType<typeof buildTestApp>>['app'];

  beforeAll(async () => {
    ({ app } = await buildTestApp());
  });

  afterAll(async () => {
    await app.close();
  });

  it('given empty api when creating todo then returns 201 and lists todo', async () => {
    const createResponse = await app.inject({
      method: 'POST',
      url: '/api/todos',
      payload: { title: 'Ship simpletodo' },
    });

    expect(createResponse.statusCode).toBe(201);
    expect(createResponse.json()).toEqual({
      entry: { id: 0, description: 'Ship simpletodo', completed: false },
    });

    const listResponse = await app.inject({ method: 'GET', url: '/api/todos' });
    expect(listResponse.statusCode).toBe(200);
    expect(listResponse.json()).toEqual({
      entries: [{ id: 0, description: 'Ship simpletodo', completed: false }],
      uid: 1,
    });
  });

  it('given todo when completing and filtering via patch then persists completed state', async () => {
    await app.inject({
      method: 'DELETE',
      url: '/api/todos/reset',
    });

    await app.inject({
      method: 'POST',
      url: '/api/todos',
      payload: { title: 'Open task' },
    });

    const completeResponse = await app.inject({
      method: 'PATCH',
      url: '/api/todos/0',
      payload: { completed: true },
    });

    expect(completeResponse.statusCode).toBe(200);
    expect(completeResponse.json()).toEqual({
      entry: { id: 0, description: 'Open task', completed: true },
    });
  });

  it('given completed todos when bulk deleting by visibility then removes them', async () => {
    await app.inject({
      method: 'DELETE',
      url: '/api/todos/reset',
    });

    await app.inject({
      method: 'POST',
      url: '/api/todos',
      payload: { title: 'Done task' },
    });

    await app.inject({
      method: 'PATCH',
      url: '/api/todos/0',
      payload: { completed: true },
    });

    const response = await app.inject({
      method: 'DELETE',
      url: '/api/todos?bulk=true',
      payload: { visibility: 'Completed' },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ deletedCount: 1 });

    const listResponse = await app.inject({ method: 'GET', url: '/api/todos' });
    expect(listResponse.json()).toEqual({ entries: [], uid: 0 });
  });

  it('given blank title when posting then returns validation error details', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/todos',
      payload: { title: '   ' },
    });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({
      error: 'validation_error',
      message: 'Title is required.',
      details: { title: 'Title is required.' },
    });
  });
});
