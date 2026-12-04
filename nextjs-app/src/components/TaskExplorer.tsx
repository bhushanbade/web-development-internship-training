'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { TaskItem } from '@/lib/tasks';

export interface TaskExplorerProps {
  initialTasks: TaskItem[];
}

/**
 * Client Component for interactive search and status filtering inside /tasks.
 * Receives initial data from a Server Component and links to dynamic /tasks/[id] routes.
 */
export default function TaskExplorer({ initialTasks }: TaskExplorerProps): React.JSX.Element {
  const [search, setSearch] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const filteredTasks = initialTasks.filter((task) => {
    const query = search.trim().toLowerCase();
    const matchesSearch =
      !query ||
      task.title.toLowerCase().includes(query) ||
      task.assignee.toLowerCase().includes(query) ||
      task.description.toLowerCase().includes(query);

    const matchesStatus = statusFilter === 'all' || task.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <section className="card" aria-label="Tasks explorer">
      <div className="card__header">
        <div>
          <h1 className="card__title">All Tasks ({filteredTasks.length})</h1>
          <p className="page-subtitle">Click any task row to open its dynamic route</p>
        </div>
      </div>

      <div className="card__body">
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

        {filteredTasks.length === 0 ? (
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
            {filteredTasks.map((task) => (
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
