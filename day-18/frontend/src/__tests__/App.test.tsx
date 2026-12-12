import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from '../App';

describe('Day 18 Frontend-to-Backend Integration Client', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('fetches paginated tasks on mount and renders API rows', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          data: [
            {
              id: 1,
              title: 'Live API Task',
              description: '',
              status: 'In Progress',
              priority: 'High',
              assignee: 'Bhushan Bade',
              created_at: '2026-12-12T00:00:00Z',
              updated_at: '2026-12-12T00:00:00Z'
            }
          ],
          meta: { page: 1, limit: 3, total: 1, totalPages: 1, hasNextPage: false, hasPrevPage: false }
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    );

    render(<App />);

    expect(await screen.findByText('Live API Task')).toBeInTheDocument();
    expect(screen.getByText('Page 1 of 1 (1 total)')).toBeInTheDocument();
  });

  it('surfaces backend Zod validation error when creating invalid task', async () => {
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            data: [],
            meta: { page: 1, limit: 3, total: 0, totalPages: 0, hasNextPage: false, hasPrevPage: false }
          }),
          { status: 200 }
        )
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            error: {
              code: 'VALIDATION_ERROR',
              message: 'Validation failed.',
              details: [{ field: 'body.title', message: 'Title must be at least 3 characters' }]
            }
          }),
          { status: 400 }
        )
      );

    render(<App />);
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));

    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: '+ Add Task' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Title must be at least 3 characters');
  });
});
