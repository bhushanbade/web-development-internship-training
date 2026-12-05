import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import TaskStatusToggle from '@/components/TaskStatusToggle';
import { fetchTaskByIdAsync } from '@/lib/tasks';

export const dynamic = 'force-dynamic';

interface TaskDetailPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ simulateError?: string }>;
}

export async function generateMetadata({ params }: TaskDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const task = await fetchTaskByIdAsync(id);
  return {
    title: task ? `${task.title} | PugArch Next.js` : 'Task Not Found | PugArch Next.js'
  };
}

/**
 * Dynamic Route Segment Page (Server Component — route "/tasks/[id]").
 * Demonstrates async server fetching, error.tsx boundary trigger, and notFound() handling.
 */
export default async function TaskDetailPage({ params, searchParams }: TaskDetailPageProps) {
  const { id } = await params;
  const { simulateError } = await searchParams;
  const task = await fetchTaskByIdAsync(id, simulateError === '1');

  if (!task) {
    notFound();
  }

  return (
    <article className="card" aria-label={`Task ${task.id} details`}>
      <div className="card__header">
        <div>
          <span className="badge badge--neutral">Dynamic Route /tasks/{task.id}</span>
          <h1 className="page-title" style={{ marginTop: '0.5rem' }}>
            {task.title}
          </h1>
        </div>
        <Link href="/tasks" className="btn btn--secondary">
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Back to Tasks</span>
        </Link>
      </div>

      <div className="card__body">
        <p style={{ fontSize: '0.95rem', color: '#334155', lineHeight: 1.6 }}>
          {task.description}
        </p>

        <div className="detail-grid">
          <div className="detail-item">
            <div className="detail-item__label">Owner</div>
            <div className="detail-item__value">{task.assignee}</div>
          </div>
          <div className="detail-item">
            <div className="detail-item__label">Category</div>
            <div className="detail-item__value">{task.category}</div>
          </div>
          <div className="detail-item">
            <div className="detail-item__label">Priority</div>
            <div className="detail-item__value">{task.priority}</div>
          </div>
          <div className="detail-item">
            <div className="detail-item__label">Due Date</div>
            <div className="detail-item__value">{task.dueDate}</div>
          </div>
        </div>

        <div
          style={{
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: '8px',
            padding: '0.9rem 1rem',
            marginBottom: '1.15rem'
          }}
        >
          <strong style={{ fontSize: '0.82rem', color: '#475569' }}>Implementation Notes</strong>
          <p style={{ fontSize: '0.875rem', color: '#0f172a', marginTop: '0.3rem' }}>
            {task.notes}
          </p>
        </div>

        <TaskStatusToggle taskId={task.id} initialStatus={task.status} />
      </div>
    </article>
  );
}
