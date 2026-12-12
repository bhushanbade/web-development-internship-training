import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  createTaskRequest,
  deleteTaskRequest,
  fetchPaginatedTasks,
  updateTaskStatusRequest
} from './api/taskClient';
import type { PaginationMeta, TaskItem, TaskPriority } from './types';
import './App.css';

const DEFAULT_META: PaginationMeta = {
  page: 1,
  limit: 3,
  total: 0,
  totalPages: 0,
  hasNextPage: false,
  hasPrevPage: false
};

export function App() {
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>(DEFAULT_META);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('Medium');
  const [assignee, setAssignee] = useState('Bhushan Bade');
  const [isSaving, setIsSaving] = useState(false);

  const loadTasks = useCallback(async (signal?: AbortSignal) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetchPaginatedTasks({
        page,
        limit: 3,
        status: statusFilter,
        search,
        signal
      });
      setTasks(response.data);
      setMeta(response.meta);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      setError(err instanceof Error ? err.message : 'Unable to reach Express backend.');
    } finally {
      setIsLoading(false);
    }
  }, [page, statusFilter, search]);

  useEffect(() => {
    const controller = new AbortController();
    void loadTasks(controller.signal);
    return () => controller.abort();
  }, [loadTasks]);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setIsSaving(true);
    setError(null);
    setToast(null);
    try {
      const created = await createTaskRequest({ title, priority, assignee });
      setTitle('');
      setPage(1);
      setToast(`Created "${created.title}" on Express backend.`);
      await loadTasks();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save task.');
    } finally {
      setIsSaving(false);
    }
  }

  async function handleToggle(task: TaskItem) {
    const nextStatus = task.status === 'Completed' ? 'In Progress' : 'Completed';
    try {
      await updateTaskStatusRequest(task.id, nextStatus);
      await loadTasks();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update task.');
    }
  }

  async function handleDelete(id: number) {
    try {
      await deleteTaskRequest(id);
      setToast('Task deleted from database.');
      await loadTasks();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete task.');
    }
  }

  return (
    <div className="container">
      <header className="topbar">
        <span className="pill">Day 18 &middot; Full-Stack Integration</span>
        <h1>PugArch Task Hub (React &harr; Express API)</h1>
        <p>Live CORS-enabled REST CRUD with server pagination and consistent error contracts.</p>
      </header>

      {toast && <div className="banner banner--success" role="status">{toast}</div>}
      {error && (
        <div className="banner banner--error" role="alert">
          <span>{error}</span>
          <button type="button" onClick={() => void loadTasks()}>Retry</button>
        </div>
      )}

      <form className="card form-grid" onSubmit={(e) => void handleCreate(e)}>
        <input
          type="text"
          aria-label="Task title"
          placeholder="New task title (min 3 chars)..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <select
          aria-label="Task priority"
          value={priority}
          onChange={(e) => setPriority(e.target.value as TaskPriority)}
        >
          <option value="Low">Low</option>
          <option value="Medium">Medium</option>
          <option value="High">High</option>
        </select>
        <input
          type="text"
          aria-label="Assignee"
          placeholder="Assignee"
          value={assignee}
          onChange={(e) => setAssignee(e.target.value)}
        />
        <button type="submit" disabled={isSaving}>
          {isSaving ? 'Saving...' : '+ Add Task'}
        </button>
      </form>

      <section className="card">
        <div className="toolbar">
          <input
            type="search"
            aria-label="Search tasks"
            placeholder="Search server tasks..."
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
          />
          <select
            aria-label="Filter status"
            value={statusFilter}
            onChange={(e) => {
              setPage(1);
              setStatusFilter(e.target.value);
            }}
          >
            <option value="all">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>
        </div>

        {isLoading ? (
          <p className="state-msg">Loading tasks from Express API...</p>
        ) : tasks.length === 0 ? (
          <p className="state-msg">No tasks found for this query.</p>
        ) : (
          <ul className="task-list">
            {tasks.map((task) => (
              <li key={task.id} className="task-row">
                <div>
                  <span className="tag">{task.priority}</span>{' '}
                  <span className="tag tag--blue">{task.status}</span>
                  <h3>{task.title}</h3>
                  <small>Assignee: {task.assignee}</small>
                </div>
                <div className="actions">
                  <button type="button" onClick={() => void handleToggle(task)}>
                    {task.status === 'Completed' ? 'Reopen' : 'Complete'}
                  </button>
                  <button type="button" onClick={() => void handleDelete(task.id)}>
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}

        <div className="pagination">
          <button
            type="button"
            disabled={!meta.hasPrevPage}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            Previous
          </button>
          <span>
            Page {meta.totalPages === 0 ? 0 : meta.page} of {meta.totalPages} ({meta.total} total)
          </span>
          <button
            type="button"
            disabled={!meta.hasNextPage}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </button>
        </div>
      </section>
    </div>
  );
}

export default App;
