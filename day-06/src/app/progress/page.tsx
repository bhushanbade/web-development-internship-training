import Link from 'next/link';
import { getTaskStats } from '@/lib/tasks';

/**
 * Progress Page (Server Component — route "/progress").
 */
export default function ProgressPage() {
  const stats = getTaskStats();

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Sprint Progress</h1>
          <p className="page-subtitle">Server-rendered progress metrics on route /progress</p>
        </div>
        <Link href="/tasks" className="btn btn--secondary">
          Review Tasks
        </Link>
      </div>

      <section className="card" aria-label="Overall progress">
        <div className="card__header">
          <h2 className="card__title">Overall Completion</h2>
          <span className="badge badge--success">{stats.completionRate}% Complete</span>
        </div>
        <div className="card__body">
          <div
            className="progress-track"
            role="progressbar"
            aria-valuenow={stats.completionRate}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div className="progress-fill" style={{ width: `${stats.completionRate}%` }} />
          </div>

          <div className="stats-grid">
            <div className="stat-card">
              <span className="stat-card__label">Completed</span>
              <span className="stat-card__value">{stats.completed}</span>
            </div>
            <div className="stat-card">
              <span className="stat-card__label">In Progress</span>
              <span className="stat-card__value">{stats.inProgress}</span>
            </div>
            <div className="stat-card">
              <span className="stat-card__label">Waiting</span>
              <span className="stat-card__value">{stats.pending}</span>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
