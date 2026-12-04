import React from 'react';
import Badge from '../Common/Badge';
import { Task } from '../../types';

export interface ProgressViewProps {
  tasks: Task[];
}

/**
 * Displays a simple visual breakdown of how many tasks are done, active, or waiting.
 */
export default function ProgressView({ tasks }: ProgressViewProps): React.JSX.Element {
  const totalCount = tasks.length;
  const completedCount = tasks.filter((t) => t.status === 'Completed').length;
  const inProgressCount = tasks.filter((t) => t.status === 'In Progress').length;
  const pendingCount = tasks.filter((t) => t.status === 'Pending').length;
  const completionRate = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <section className="tab-pane" aria-label="Task progress">
      <div className="panel-card">
        <div className="panel-card__header">
          <div>
            <h2 className="panel-card__title">Overall Task Progress</h2>
            <p className="section-subtitle">Live snapshot of your current task list</p>
          </div>
          <Badge variant={completionRate >= 50 ? 'success' : 'info'}>
            {completionRate}% Complete
          </Badge>
        </div>

        <div className="progress-bar-container">
          <div className="progress-bar-track" role="progressbar" aria-valuenow={completionRate} aria-valuemin={0} aria-valuemax={100}>
            <div className="progress-bar-fill" style={{ width: `${completionRate}%` }} />
          </div>
        </div>

        <div className="analytics-summary">
          <div className="analytics-metric">
            <span className="metric-val">{completedCount}</span>
            <span className="metric-lbl">Done</span>
          </div>
          <div className="analytics-metric">
            <span className="metric-val">{inProgressCount}</span>
            <span className="metric-lbl">In Progress</span>
          </div>
          <div className="analytics-metric">
            <span className="metric-val">{pendingCount}</span>
            <span className="metric-lbl">Waiting</span>
          </div>
        </div>
      </div>
    </section>
  );
}
