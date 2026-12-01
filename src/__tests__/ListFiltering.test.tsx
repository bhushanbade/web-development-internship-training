import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TaskList from '../components/TaskList/TaskList';
import App from '../App';
import { Task } from '../types';
import * as api from '../services/api';

const sampleTasks: Task[] = [
  {
    id: 1,
    title: 'Design PostgreSQL Schema',
    category: 'Backend',
    assignee: 'Bhushan Bade',
    priority: 'High',
    status: 'In Progress',
    dueDate: '2026-11-28',
    description: 'Create tables and foreign keys.'
  },
  {
    id: 2,
    title: 'Add Accessible Input Component',
    category: 'Frontend',
    assignee: 'Alex Rivera',
    priority: 'Medium',
    status: 'Completed',
    dueDate: '2026-11-29',
    description: 'Ensure proper ARIA attributes.'
  }
];

describe('TaskList Filtering & Async States', () => {
  it('invokes search, status, priority, category, and reset callbacks', async () => {
    const user = userEvent.setup();
    const onSearchChange = vi.fn();
    const onStatusFilterChange = vi.fn();
    const onPriorityFilterChange = vi.fn();
    const onCategoryFilterChange = vi.fn();
    const onResetFilters = vi.fn();

    render(
      <TaskList
        tasks={sampleTasks}
        onRetry={vi.fn()}
        onToggleStatus={vi.fn()}
        onDeleteTask={vi.fn()}
        searchQuery="Schema"
        onSearchChange={onSearchChange}
        statusFilter="all"
        onStatusFilterChange={onStatusFilterChange}
        priorityFilter="all"
        onPriorityFilterChange={onPriorityFilterChange}
        categoryFilter="all"
        onCategoryFilterChange={onCategoryFilterChange}
        onResetFilters={onResetFilters}
        onOpenCreateModal={vi.fn()}
        onToggleSimulateError={vi.fn()}
        onToggleSlowNetwork={vi.fn()}
      />
    );

    expect(screen.getByText('Design PostgreSQL Schema')).toBeInTheDocument();
    expect(screen.getByText('Add Accessible Input Component')).toBeInTheDocument();

    const searchInput = screen.getByRole('textbox', { name: /search sprint tasks/i });
    await user.type(searchInput, 's');
    expect(onSearchChange).toHaveBeenCalledWith('Schemas');

    await user.selectOptions(screen.getByRole('combobox', { name: /filter by status/i }), 'Completed');
    expect(onStatusFilterChange).toHaveBeenCalledWith('Completed');

    await user.selectOptions(screen.getByRole('combobox', { name: /filter by priority/i }), 'High');
    expect(onPriorityFilterChange).toHaveBeenCalledWith('High');

    await user.selectOptions(screen.getByRole('combobox', { name: /filter by category/i }), 'Frontend');
    expect(onCategoryFilterChange).toHaveBeenCalledWith('Frontend');

    await user.click(screen.getByRole('button', { name: /^reset$/i }));
    expect(onResetFilters).toHaveBeenCalledTimes(1);
  });

  it('renders empty state with reset action when no tasks match search query', async () => {
    const user = userEvent.setup();
    const onResetFilters = vi.fn();

    render(
      <TaskList
        tasks={[]}
        onRetry={vi.fn()}
        onToggleStatus={vi.fn()}
        onDeleteTask={vi.fn()}
        searchQuery="NonExistentTask"
        onSearchChange={vi.fn()}
        statusFilter="all"
        onStatusFilterChange={vi.fn()}
        priorityFilter="all"
        onPriorityFilterChange={vi.fn()}
        categoryFilter="all"
        onCategoryFilterChange={vi.fn()}
        onResetFilters={onResetFilters}
        onOpenCreateModal={vi.fn()}
        onToggleSimulateError={vi.fn()}
        onToggleSlowNetwork={vi.fn()}
      />
    );

    expect(screen.getByText(/no tasks found matching "NonExistentTask"/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /reset filters/i }));
    expect(onResetFilters).toHaveBeenCalledTimes(1);
  });

  it('renders ErrorAlert and invokes onRetry when error is present', async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();

    render(
      <TaskList
        tasks={[]}
        error={new Error('HTTP 500: Service Unavailable')}
        onRetry={onRetry}
        onToggleStatus={vi.fn()}
        onDeleteTask={vi.fn()}
        onSearchChange={vi.fn()}
        onStatusFilterChange={vi.fn()}
        onPriorityFilterChange={vi.fn()}
        onCategoryFilterChange={vi.fn()}
        onResetFilters={vi.fn()}
        onOpenCreateModal={vi.fn()}
        onToggleSimulateError={vi.fn()}
        onToggleSlowNetwork={vi.fn()}
      />
    );

    expect(screen.getByRole('alert')).toHaveTextContent('HTTP 500: Service Unavailable');
    await user.click(screen.getByRole('button', { name: /retry request/i }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

describe('App Integration: Live List Filtering', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('filters tasks by search query and status dropdown, then resets cleanly', async () => {
    const user = userEvent.setup();
    const fetchSpy = vi.spyOn(api, 'fetchTasks').mockImplementation(async (params = {}) => {
      const query = (params.search || '').trim().toLowerCase();
      let filtered = [...sampleTasks];

      if (query) {
        filtered = filtered.filter(
          (t) =>
            t.title.toLowerCase().includes(query) ||
            t.assignee.toLowerCase().includes(query)
        );
      }
      if (params.status && params.status !== 'all') {
        filtered = filtered.filter((t) => t.status === params.status);
      }

      return {
        data: filtered,
        total: filtered.length,
        timestamp: '2026-12-01T00:00:00.000Z'
      };
    });

    render(<App />);

    // Initial load resolves both sample tasks
    expect(await screen.findByText('Design PostgreSQL Schema')).toBeInTheDocument();
    expect(screen.getByText('Add Accessible Input Component')).toBeInTheDocument();

    // Filter by status = Completed
    await user.selectOptions(screen.getByRole('combobox', { name: /filter by status/i }), 'Completed');
    await waitFor(() => {
      expect(screen.queryByText('Design PostgreSQL Schema')).not.toBeInTheDocument();
    });
    expect(screen.getByText('Add Accessible Input Component')).toBeInTheDocument();

    // Type search query that matches nothing -> empty state
    const searchInput = screen.getByRole('textbox', { name: /search sprint tasks/i });
    await user.type(searchInput, 'UnknownQueryXYZ');
    expect(await screen.findByText(/no tasks found matching "UnknownQueryXYZ"/i)).toBeInTheDocument();

    // Reset filters -> restores full list
    await user.click(screen.getByRole('button', { name: /reset filters/i }));
    expect(await screen.findByText('Design PostgreSQL Schema')).toBeInTheDocument();
    expect(screen.getByText('Add Accessible Input Component')).toBeInTheDocument();
    expect(fetchSpy).toHaveBeenCalled();
  });
});
