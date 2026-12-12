import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from '../App';

function jsonResponse(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' }
  });
}

describe('Day 20 Capstone Role-Based UI', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('signs in as Intern and enforces UI RBAC restrictions cleanly', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input);
      if (url.endsWith('/api/auth/login')) {
        return jsonResponse({
          data: {
            user: { id: 3, name: 'Bhushan Bade', email: 'intern@pugarch.dev', role: 'intern' },
            token: 'jwt-intern'
          }
        });
      }
      if (url.includes('/api/tasks')) {
        return jsonResponse({
          data: [
            {
              id: 1,
              project_id: 1,
              project_name: 'PugArch Task Hub',
              assignee_id: 3,
              assignee_name: 'Bhushan Bade',
              title: 'Intern Demo Task',
              description: '',
              status: 'In Progress',
              priority: 'High',
              due_date: '2026-12-12'
            }
          ],
          meta: { page: 1, limit: 5, total: 1, totalPages: 1, hasNextPage: false, hasPrevPage: false },
          summary: { total: 1, completed: 0, in_progress: 1, pending: 0 }
        });
      }
      if (url.endsWith('/api/projects')) {
        return jsonResponse({ data: [{ id: 1, name: 'PugArch Task Hub', description: '', status: 'active', task_count: 1 }] });
      }
      return jsonResponse({ data: [] });
    });

    render(<App />);
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Intern Demo' }));

    expect(await screen.findByText('Intern Demo Task')).toBeInTheDocument();
    expect(screen.getByText(/RBAC Notice: Logged in as/i)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '+ Create Task' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Delete' })).not.toBeInTheDocument();
  });

  it('signs in as Admin and unlocks task creation, delete buttons, and audit activity', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input);
      if (url.endsWith('/api/auth/login')) {
        return jsonResponse({
          data: {
            user: { id: 1, name: 'Sarah Chen', email: 'admin@pugarch.dev', role: 'admin' },
            token: 'jwt-admin'
          }
        });
      }
      if (url.includes('/api/tasks')) {
        return jsonResponse({
          data: [
            {
              id: 1,
              project_id: 1,
              project_name: 'PugArch Task Hub',
              assignee_id: 1,
              assignee_name: 'Sarah Chen',
              title: 'Admin Review Task',
              description: '',
              status: 'Completed',
              priority: 'High',
              due_date: '2026-12-12'
            }
          ],
          meta: { page: 1, limit: 5, total: 1, totalPages: 1, hasNextPage: false, hasPrevPage: false },
          summary: { total: 1, completed: 1, in_progress: 0, pending: 0 }
        });
      }
      if (url.endsWith('/api/projects')) {
        return jsonResponse({ data: [{ id: 1, name: 'PugArch Task Hub', description: '', status: 'active', task_count: 1 }] });
      }
      if (url.endsWith('/api/audit-logs')) {
        return jsonResponse({
          data: [
            {
              id: 1,
              action: 'SEED_WORKSPACE',
              entity_type: 'project',
              entity_id: 1,
              summary: 'Initialized workspace',
              actor_name: 'Sarah Chen',
              actor_role: 'admin',
              created_at: '2026-12-12T00:00:00Z'
            }
          ]
        });
      }
      return jsonResponse({ data: [] });
    });

    render(<App />);
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Admin Demo' }));

    expect(await screen.findByText('Admin Review Task')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '+ Create Task' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Delete' })).toBeInTheDocument();
    expect(screen.getByText(/Recent Audit Activity/i)).toBeInTheDocument();
  });
});
