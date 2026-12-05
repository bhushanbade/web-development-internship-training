'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { TaskItem } from '@/lib/tasks';

export interface TaskExplorerProps {
  initialTasks: TaskItem[];
}

/**
 * Client Component combining SSR-hydrated initial data with live client-side fetching
 * (/api/tasks), AbortController cancellation, loading, error, empty, and create states.
 */
export default function TaskExplorer({ initialTasks }: TaskExplorerProps): React.JSX.Element {
  const [tasks, setTasks] = useState<TaskItem[]>(initialTasks);
  const [search, setSearch] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [simulateError, setSimulateError] = useState<boolean>(false);
  const [newTitle, setNewTitle] = useState<string>('');
  const [creating, setCreating] = useState<boolean>(false);

  const loadFromApi = useCallback(
    async (signal?: AbortSignal) => {
      setIsLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams();
        if (search.trim()) params.set('search', search.trim());
        if (statusFilter !== 'all') params.set('status', statusFilter);
        if (simulateError) params.set('error', '1');

        const res = await fetch(`/api/tasks?${params.toString()}`, { signal });
        const payload = (await res.json()) as { data?: TaskItem[]; error?: string };
        if (!res.ok) {
          throw new Error(payload.error || `HTTP ${res.status}`);
        }
        setTasks(payload.data ?? []);
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setError(err instanceof Error ? err.message : 'Failed to fetch tasks.');
      } finally {
        setIsLoading(false);
      }
    },
    [search, statusFilter, simulateError]
  );

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => {
      void loadFromApi(controller.signal);
    }, 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [loadFromApi]);

  const handleQuickCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newTitle.trim().length < 5) {
      setError('New task title must be at least 5 characters.');
      return;
    }
    setCreating(true);
    setError(null);
    try {
      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: newTitle.trim() })
      });
      const payload = (await res.json()) as { data?: TaskItem; error?: string };
      if (!res.ok) {
        throw new Error(payload.error || 'Could not create task.');
      }
      setNewTitle('');
      await loadFromApi();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create task.');
    } finally {
      setCreating(false);
    }
  };

  return (
    <section className="card" aria-label="Tasks explorer">
      <div className="card__header">
        <div>
          <h1 className="card__title">Tasks ({tasks.length})</h1>
          <p className="page-subtitle">
            Client-side fetch via <code>/api/tasks</code> with loading, error, and empty states
          </p>
        </div>

        <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem', cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={simulateError}
            onChange={(e) => setSimulateError(e.target.checked)}
          />
          <span>Simulate API 500</span>
        </label>
      </div>

      <div className="card__body">
        <form onSubmit={handleQuickCreate} className="filter-bar" style={{ marginBottom: '0.75rem' }}>
          <input
            type="text"
            className="search-input"
            placeholder="Quick-add a task (min 5 chars)..."
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            aria-label="New task title"
          />
          <button type="submit" className="btn btn--primary" disabled={creating}>
            {creating ? 'Adding...' : '+ Add Task'}
          </button>
        </form>

        <div className="filter-bar">
          <input
            type="text"
            className="search-input"
            placeholder="Search tasks by title or owner..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search tasks"
          />
          <select
            className="select-input"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
          >
            <option value="all">All Statuses</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
            <option value="Pending">Pending</option>
          </select>
        </div>

        {error && (
          <div
            role="alert"
            style={{
              background: '#fef2f2',
              border: '1px solid #fecaca',
              borderRadius: '8px',
              padding: '0.9rem 1rem',
              marginBottom: '1rem',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '0.75rem',
              flexWrap: 'wrap'
            }}
          >
            <span style={{ color: '#991b1b', fontSize: '0.875rem', fontWeight: 500 }}>{error}</span>
            <button
              type="button"
              className="btn btn--secondary"
              onClick={() => {
                setSimulateError(false);
                setError(null);
              }}
            >
              Retry
            </button>
          </div>
        )}

        {isLoading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }} aria-busy="true">
            {[1, 2, 3].map((idx) => (
              <div key={idx} style={{ height: '60px', borderRadius: '8px', background: '#f1f5f9' }} />
            ))}
          </div>
        ) : tasks.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem 1rem', color: '#64748b' }}>
            <p style={{ marginBottom: '0.75rem' }}>No tasks match your current filter.</p>
            <button
              type="button"
              className="btn btn--secondary"
              onClick={() => {
                setSearch('');
                setStatusFilter('all');
              }}
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <ul className="task-list">
            {tasks.map((task) => (
              <li key={task.id}>
                <Link href={`/tasks/${task.id}`} className="task-row">
                  <div>
                    <div className="task-row__title">{task.title}</div>
                    <div className="task-row__meta">
                      {task.category} • {task.assignee} • Due {task.dueDate}
                    </div>
                  </div>
                  <div className="task-row__badges">
                    <span
                      className={`badge ${
                        task.priority === 'High'
                          ? 'badge--danger'
                          : task.priority === 'Medium'
                            ? 'badge--warning'
                            : 'badge--info'
                      }`}
                    >
                      {task.priority}
                    </span>
                    <span
                      className={`badge ${
                        task.status === 'Completed'
                          ? 'badge--success'
                          : task.status === 'In Progress'
                            ? 'badge--info'
                            : 'badge--warning'
                      }`}
                    >
                      {task.status}
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
