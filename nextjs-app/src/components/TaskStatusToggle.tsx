'use client';

import React, { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { TaskStatus } from '@/lib/tasks';

export interface TaskStatusToggleProps {
  initialStatus: TaskStatus;
}

/**
 * Small Client Component island embedded inside the Server Component TaskDetailPage.
 * Keeps the dynamic route page server-rendered while enabling interactive status toggling.
 */
export default function TaskStatusToggle({ initialStatus }: TaskStatusToggleProps): React.JSX.Element {
  const [status, setStatus] = useState<TaskStatus>(initialStatus);

  const cycleStatus = (): void => {
    const next: TaskStatus =
      status === 'Pending'
        ? 'In Progress'
        : status === 'In Progress'
          ? 'Completed'
          : 'Pending';
    setStatus(next);
  };

  return (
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
      <button type="button" className="btn btn--primary" onClick={cycleStatus}>
        <CheckCircle2 size={16} aria-hidden="true" />
        <span>Change Status</span>
      </button>
    </div>
  );
}
