import React from 'react';
import { 
  CheckCircle2, 
  Trash2, 
  Calendar, 
  Tag, 
  User, 
  Search, 
  Filter, 
  RotateCcw, 
  Bug, 
  Clock 
} from 'lucide-react';
import Badge from '../Common/Badge';
import Button from '../Common/Button';
import Input from '../Common/Input';
import DataTable, { DataTableColumn } from '../Common/DataTable';
import { SkeletonTaskRow } from '../Common/Skeleton';
import ErrorAlert from '../Common/ErrorAlert';
import EmptyState from '../Common/EmptyState';
import { Task, TaskStatus, BadgeVariant } from '../../types';
import './TaskList.css';

export interface TaskListProps {
  tasks?: Task[];
  isLoading?: boolean;
  error?: Error | null;
  onRetry: () => void;
  onToggleStatus: (id: number, nextStatus: TaskStatus) => void;
  onDeleteTask: (id: number) => void;
  searchQuery?: string;
  onSearchChange: (query: string) => void;
  statusFilter?: string;
  onStatusFilterChange: (status: string) => void;
  priorityFilter?: string;
  onPriorityFilterChange: (priority: string) => void;
  categoryFilter?: string;
  onCategoryFilterChange: (category: string) => void;
  onResetFilters: () => void;
  onOpenCreateModal: () => void;
  simulateError?: boolean;
  onToggleSimulateError: (simulate: boolean) => void;
  slowNetwork?: boolean;
  onToggleSlowNetwork: (slow: boolean) => void;
}

/**
 * TaskList Component — Composed with Reusable Input, Button, and DataTable (Day 4).
 * Includes accessible semantic controls, screen-reader labels, and live status regions.
 */
export default function TaskList({
  tasks = [],
  isLoading = false,
  error = null,
  onRetry,
  onToggleStatus,
  onDeleteTask,
  searchQuery = '',
  onSearchChange,
  statusFilter = 'all',
  onStatusFilterChange,
  priorityFilter = 'all',
  onPriorityFilterChange,
  categoryFilter = 'all',
  onCategoryFilterChange,
  onResetFilters,
  onOpenCreateModal,
  simulateError = false,
  onToggleSimulateError,
  slowNetwork = false,
  onToggleSlowNetwork
}: TaskListProps): React.JSX.Element {
  const getPriorityVariant = (priority?: string): BadgeVariant => {
    switch (priority?.toLowerCase()) {
      case 'high': return 'danger';
      case 'medium': return 'warning';
      case 'low': return 'info';
      default: return 'neutral';
    }
  };

  const getStatusVariant = (status?: string): BadgeVariant => {
    switch (status?.toLowerCase()) {
      case 'completed': return 'success';
      case 'in progress': return 'info';
      case 'pending': return 'warning';
      default: return 'neutral';
    }
  };

  const hasActiveFilters = Boolean(
    searchQuery || statusFilter !== 'all' || priorityFilter !== 'all' || categoryFilter !== 'all'
  );

  const columns: DataTableColumn<Task>[] = [
    {
      key: 'status',
      header: 'Status',
      align: 'center',
      headerClassName: 'task-list__th--status',
      render: (task) => {
        const isCompleted = task.status?.toLowerCase() === 'completed';
        const nextStatus: TaskStatus = isCompleted ? 'In Progress' : 'Completed';
        return (
          <button
            type="button"
            className={`task-list__status-toggle ${isCompleted ? 'task-list__status-toggle--done' : ''}`}
            onClick={() => onToggleStatus(task.id, nextStatus)}
            title={isCompleted ? 'Mark as In Progress' : 'Mark as Completed'}
            aria-label={`Mark "${task.title}" as ${nextStatus}`}
            aria-pressed={isCompleted}
          >
            <CheckCircle2 size={18} aria-hidden="true" />
          </button>
        );
      }
    },
    {
      key: 'details',
      header: 'Task Details',
      headerClassName: 'task-list__th--title',
      render: (task) => {
        const isCompleted = task.status?.toLowerCase() === 'completed';
        return (
          <>
            <div className="task-list__title-group">
              <span className={`task-list__item-title ${isCompleted ? 'task-list__item-title--strikethrough' : ''}`}>
                {task.title}
              </span>
              <Badge variant={getStatusVariant(task.status)} size="small">
                {task.status}
              </Badge>
            </div>
            {task.description && (
              <p className="task-list__item-desc">{task.description}</p>
            )}
          </>
        );
      }
    },
    {
      key: 'category',
      header: 'Category',
      render: (task) => (
        <span className="task-list__meta-item">
          <Tag size={13} className="task-list__meta-icon" aria-hidden="true" />
          {task.category}
        </span>
      )
    },
    {
      key: 'assignee',
      header: 'Assignee',
      render: (task) => (
        <span className="task-list__meta-item">
          <User size={13} className="task-list__meta-icon" aria-hidden="true" />
          {task.assignee}
        </span>
      )
    },
    {
      key: 'priority',
      header: 'Priority',
      render: (task) => (
        <Badge variant={getPriorityVariant(task.priority)} size="small">
          {task.priority}
        </Badge>
      )
    },
    {
      key: 'dueDate',
      header: 'Due Date',
      render: (task) => (
        <span className="task-list__meta-item">
          <Calendar size={13} className="task-list__meta-icon" aria-hidden="true" />
          {task.dueDate}
        </span>
      )
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'center',
      headerClassName: 'task-list__th--actions',
      render: (task) => (
        <button
          type="button"
          className="task-list__action-btn task-list__action-btn--delete"
          onClick={() => onDeleteTask(task.id)}
          title="Delete task"
          aria-label={`Delete "${task.title}"`}
        >
          <Trash2 size={16} aria-hidden="true" />
        </button>
      )
    }
  ];

  return (
    <div className="task-view-container">
      {/* 1. Mentor Testing Toolbar */}
      <section className="mentor-toolbar" aria-label="Mentor Testing Controls">
        <div className="mentor-toolbar__label">
          <Bug size={14} className="mentor-toolbar__icon" aria-hidden="true" />
          <span>Mentor Testing Controls (Async & Accessibility Verification):</span>
        </div>
        <div className="mentor-toolbar__toggles">
          <label className="mentor-toggle">
            <input
              type="checkbox"
              checked={slowNetwork}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => onToggleSlowNetwork(e.target.checked)}
            />
            <span className="mentor-toggle__text">
              <Clock size={13} aria-hidden="true" /> Slow Network (1.5s delay)
            </span>
          </label>

          <label className="mentor-toggle mentor-toggle--danger">
            <input
              type="checkbox"
              checked={simulateError}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => onToggleSimulateError(e.target.checked)}
            />
            <span className="mentor-toggle__text">
              <RotateCcw size={13} aria-hidden="true" /> Simulate API 500 Error
            </span>
          </label>
        </div>
      </section>

      {/* 2. Search & Multi-Filter Control Bar */}
      <div className="task-filter-bar" role="search" aria-label="Filter sprint tasks">
        <Input
          type="text"
          icon={Search}
          containerClassName="task-filter-bar__search"
          placeholder="Search by title, assignee, or description..."
          value={searchQuery}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => onSearchChange(e.target.value)}
          onClear={() => onSearchChange('')}
          aria-label="Search sprint tasks"
        />

        <div className="task-filter-bar__selects">
          <div className="select-wrapper">
            <Filter size={13} className="select-icon" aria-hidden="true" />
            <select
              value={statusFilter}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => onStatusFilterChange(e.target.value)}
              className="filter-select"
              aria-label="Filter by status"
            >
              <option value="all">All Statuses</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
              <option value="Pending">Pending</option>
            </select>
          </div>

          <div className="select-wrapper">
            <select
              value={priorityFilter}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => onPriorityFilterChange(e.target.value)}
              className="filter-select"
              aria-label="Filter by priority"
            >
              <option value="all">All Priorities</option>
              <option value="High">High Priority</option>
              <option value="Medium">Medium Priority</option>
              <option value="Low">Low Priority</option>
            </select>
          </div>

          <div className="select-wrapper">
            <select
              value={categoryFilter}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => onCategoryFilterChange(e.target.value)}
              className="filter-select"
              aria-label="Filter by category"
            >
              <option value="all">All Categories</option>
              <option value="Frontend">Frontend</option>
              <option value="Backend">Backend</option>
              <option value="Database">Database</option>
              <option value="Architecture">Architecture</option>
              <option value="Testing">Testing</option>
              <option value="Training">Training</option>
            </select>
          </div>

          {hasActiveFilters && (
            <Button variant="ghost" size="small" onClick={onResetFilters}>
              Reset
            </Button>
          )}
        </div>
      </div>

      {/* Screen-reader status announcement for filtering updates */}
      <p className="sr-only" aria-live="polite">
        {isLoading
          ? 'Loading sprint tasks...'
          : error
            ? 'Error loading sprint tasks.'
            : `Showing ${tasks.length} sprint ${tasks.length === 1 ? 'task' : 'tasks'}.`}
      </p>

      {/* 3. Conditional Rendering of the 4 Async UI States */}
      {error && !isLoading && (
        <ErrorAlert
          title="API Connection Failed (HTTP 500)"
          message={error.message || 'Unable to retrieve tasks from server. The simulated network error is active.'}
          onRetry={onRetry}
          isRetrying={isLoading}
        />
      )}

      {(!error || isLoading) && (
        <DataTable<Task>
          data={tasks}
          columns={columns}
          keyExtractor={(task) => task.id}
          caption="Sprint tasks table"
          isLoading={isLoading}
          rowClassName={(task) =>
            task.status?.toLowerCase() === 'completed' ? 'task-list__row--completed' : ''
          }
          skeletonRows={
            <>
              <SkeletonTaskRow />
              <SkeletonTaskRow />
              <SkeletonTaskRow />
              <SkeletonTaskRow />
            </>
          }
          emptyState={
            <EmptyState
              title={searchQuery ? `No tasks found matching "${searchQuery}"` : 'No sprint tasks found'}
              description={
                hasActiveFilters
                  ? 'None of your active tasks match the current filter criteria. Try resetting your filters.'
                  : 'Your sprint board is currently empty. Create your first task to get started.'
              }
              actionLabel="Create Task"
              onAction={onOpenCreateModal}
              onResetFilters={hasActiveFilters ? onResetFilters : null}
            />
          }
        />
      )}
    </div>
  );
}
