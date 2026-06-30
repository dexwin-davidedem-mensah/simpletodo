import type { ReactNode } from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ListTodosResponse } from '@simpletodo/contracts/todos';
import { ok } from 'neverthrow';
import { TodosFlow } from '@/modules/todos/flows/TodosFlow';
import * as todosApi from '@/modules/todos/adapters/todos.api';

function createQueryWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });

  return ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}

async function renderTodosFlow(options?: { listTodosResult?: ListTodosResponse }) {
  vi.spyOn(todosApi, 'listTodos').mockResolvedValue(
    ok(
      options?.listTodosResult ?? {
        entries: [],
        uid: 0,
      },
    ),
  );

  return {
    user: userEvent.setup(),
    ...render(<TodosFlow />, { wrapper: createQueryWrapper() }),
  };
}

describe('TodosFlow', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('given empty list when user adds todo then renders it', async () => {
    vi.spyOn(todosApi, 'createTodo').mockResolvedValue(
      ok({ id: 0, description: 'Write tests', completed: false }),
    );

    const { user } = await renderTodosFlow();

    await user.type(await screen.findByLabelText('What needs to be done?'), 'Write tests');
    await user.keyboard('{Enter}');

    await waitFor(() => {
      expect(screen.getByText('Write tests')).toBeInTheDocument();
    });
  });

  it('given todos when user filters active then hides completed items', async () => {
    const { user } = await renderTodosFlow({
      listTodosResult: {
        entries: [
          { id: 0, description: 'Open task', completed: false },
          { id: 1, description: 'Done task', completed: true },
        ],
        uid: 2,
      },
    });

    await waitFor(() => {
      expect(screen.getByText('Open task')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: 'Active' }));

    expect(screen.getByText('Open task')).toBeInTheDocument();
    expect(screen.queryByText('Done task')).not.toBeInTheDocument();
  });

  it('given saved todos when active filter selected then marks active filter selected', async () => {
    const { user } = await renderTodosFlow({
      listTodosResult: {
        entries: [{ id: 0, description: 'Saved', completed: false }],
        uid: 1,
      },
    });

    await waitFor(() => {
      expect(screen.getByText('Saved')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: 'Active' }));

    expect(screen.getByRole('button', { name: 'Active' })).toHaveClass('selected');
  });

  it('given todos when user filters completed then hides active items', async () => {
    const { user } = await renderTodosFlow({
      listTodosResult: {
        entries: [
          { id: 0, description: 'Open task', completed: false },
          { id: 1, description: 'Done task', completed: true },
        ],
        uid: 2,
      },
    });

    await waitFor(() => {
      expect(screen.getByText('Done task')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: 'Completed' }));

    expect(screen.getByText('Done task')).toBeInTheDocument();
    expect(screen.queryByText('Open task')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Completed' })).toHaveClass('selected');
  });

  it('given filtered todos when user selects all then shows every item again', async () => {
    const { user } = await renderTodosFlow({
      listTodosResult: {
        entries: [
          { id: 0, description: 'Open task', completed: false },
          { id: 1, description: 'Done task', completed: true },
        ],
        uid: 2,
      },
    });

    await waitFor(() => {
      expect(screen.getByText('Open task')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: 'Active' }));
    expect(screen.queryByText('Done task')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'All' }));

    expect(screen.getByText('Open task')).toBeInTheDocument();
    expect(screen.getByText('Done task')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'All' })).toHaveClass('selected');
  });
});
