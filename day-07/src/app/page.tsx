import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { getAllTasks, getTaskStats } from '@/lib/tasks';

export const revalidate = 60;

/**
 * Overview Page (Server Component — route "/") using ISR (revalidate = 60s)
 * plus on-demand revalidation via revalidatePath('/') on API mutations.
 */
export default function HomePage() {
  const stats = getTaskStats();
  const recentTasks = getAllTasks().slice(0, 4);

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard Overview</h1>
          <p className="page-subtitle">
            Data-driven Next.js App Router pages with SSR, ISR revalidation, and error/loading states
          </p>
        </div>
        <Link href="/tasks" className="btn btn--primary">
          <span>Open All Tasks</span>
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>

      <section className="stats-grid" aria-label="Task summary">
        <div className="stat-card">
          <span className="stat-card__label">Total Tasks</span>
          <span className="stat-card__value">{stats.total}</span>
          <span className="stat-card__hint">Active workspace items</span>
        </div>
        <div className="stat-card">
          <span className="stat-card__label">Completed</span>
          <span className="stat-card__value">{stats.completed}</span>
          <span className="stat-card__hint">{stats.completionRate}% finished</span>
        </div>
        <div className="stat-card">
          <span className="stat-card__label">In Progress</span>
          <span className="stat-card__value">{stats.inProgress}</span>
          <span className="stat-card__hint">Currently active</span>
        </div>
        <div className="stat-card">
          <span className="stat-card__label">Waiting</span>
          <span className="stat-card__value">{stats.pending}</span>
          <span className="stat-card__hint">Up next</span>
        </div>
      </section>

      <section className="card" aria-label="Recent tasks">
        <div className="card__header">
          <h2 className="card__title">Recent Tasks</h2>
          <Link href="/tasks" className="btn btn--secondary">
            View All ({stats.total})
          </Link>
        </div>
        <div className="card__body">
          <ul className="task-list">
            {recentTasks.map((task) => (
              <li key={task.id}>
                <Link href={`/tasks/${task.id}`} className="task-row">
                  <div>
                    <div className="task-row__title">{task.title}</div>
                    <div className="task-row__meta">
                      {task.assignee} • Due {task.dueDate}
                    </div>
                  </div>
                  <div className="task-row__badges">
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
                    <span className="badge badge--neutral">#{task.id}</span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
