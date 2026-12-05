'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2 } from 'lucide-react';
import { TaskStatus } from '@/lib/tasks';

export interface TaskStatusToggleProps {
  taskId: string;
  initialStatus: TaskStatus;
}

/**
 * Persists status updates via PATCH /api/tasks/[id] and calls router.refresh()
 * to synchronize Server Component caches.
 */
export default function TaskStatusToggle({
  taskId,
  initialStatus
}: TaskStatusToggleProps): React.JSX.Element {
  const router = useRouter();
  const [status, setStatus] = useState<TaskStatus>(initialStatus);
  const [saving, setSaving] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<string>('');

  const cycleStatus = async (): Promise<void> => {
    const next: TaskStatus =
      status === 'Pending'
        ? 'In Progress'
        : status === 'In Progress'
          ? 'Completed'
          : 'Pending';

    setSaving(true);
    setFeedback('');
    try {
      const res = await fetch(`/api/tasks/${taskId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: next })
      });
      if (!res.ok) throw new Error('Update failed');
      setStatus(next);
      setFeedback(`Saved "${next}" and revalidated server cache.`);
      router.refresh();
    } catch {
      setFeedback('Could not save status update.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
        <span
          className={`badge ${
            status === 'Completed'
              ? 'badge--success'
              : status === 'In Progress'
                ? 'badge--info'
                : 'badge--warning'
          }`}
        >
          Current Status: {status}
        </span>
        <button type="button" className="btn btn--primary" onClick={cycleStatus} disabled={saving}>
          <CheckCircle2 size={16} aria-hidden="true" />
          <span>{saving ? 'Saving...' : 'Change Status'}</span>
        </button>
      </div>
      {feedback && <p style={{ fontSize: '0.8rem', color: '#059669' }}>{feedback}</p>}
    </div>
  );
}
