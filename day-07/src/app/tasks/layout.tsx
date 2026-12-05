import Link from 'next/link';
import { getTaskStats } from '@/lib/tasks';

/**
 * Nested Layout for /tasks and /tasks/[id] (Server Component).
 * Stays mounted when navigating between the tasks list and any individual task detail page.
 */
export default function TasksLayout({ children }: { children: React.ReactNode }) {
  const stats = getTaskStats();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
      <div className="tasks-subnav">
        <div>
          <strong style={{ fontSize: '0.95rem' }}>Tasks Workspace</strong>
          <p className="page-subtitle">
            Shared nested layout across <code>/tasks</code> and <code>/tasks/[id]</code>
          </p>
        </div>
        <div className="tasks-subnav__links">
          <Link href="/tasks" className="subnav-pill">
            All ({stats.total})
          </Link>
          <span className="subnav-pill">In Progress ({stats.inProgress})</span>
          <span className="subnav-pill">Completed ({stats.completed})</span>
        </div>
      </div>

      {children}
    </div>
  );
}
