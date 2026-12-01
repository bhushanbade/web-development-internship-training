import React from 'react';
import { SearchX, Plus, RefreshCw, LucideIcon } from 'lucide-react';
import Button from './Button';
import './EmptyState.css';

export interface EmptyStateProps {
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  onResetFilters?: (() => void) | null;
  icon?: LucideIcon | React.ComponentType<{ size?: number }>;
}

/**
 * EmptyState Component — Demonstrates Empty UI State.
 * Demonstrates: Nullable callbacks and typed Lucide icons.
 */
export default function EmptyState({
  title = 'No tasks found',
  description = 'Try adjusting your search criteria, clear filters, or create a new task.',
  actionLabel = 'Create Task',
  onAction,
  onResetFilters,
  icon: Icon = SearchX
}: EmptyStateProps): React.JSX.Element {
  return (
    <div className="empty-state">
      <div className="empty-state__icon-box">
        <Icon size={36} />
      </div>
      <h3 className="empty-state__title">{title}</h3>
      <p className="empty-state__desc">{description}</p>
      
      <div className="empty-state__actions">
        {onResetFilters && (
          <Button variant="secondary" size="small" icon={RefreshCw} onClick={onResetFilters}>
            Reset Filters
          </Button>
        )}
        {onAction && (
          <Button variant="primary" size="small" icon={Plus} onClick={onAction}>
            {actionLabel}
          </Button>
        )}
      </div>
    </div>
  );
}
