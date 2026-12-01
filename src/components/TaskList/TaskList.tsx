import React from 'react';
import {
  CheckCircle2,
  Trash2,
  Calendar,
  Tag,
  User,
  Search,
  Filter,
  Clock,
  AlertTriangle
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

/**
 * Searchable and filterable task table built from reusable Input, Button, Badge, and DataTable.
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
  const hasActiveFilters = Boolean(
    searchQuery || statusFilter !== 'all' || priorityFilter !== 'all' || categoryFilter !== 'all'
  );

  const columns: DataTableColumn<Task>[] = [
    {
      key: 'status',
      header: 'Done',
      align: 'center',
      headerClassName: 'task-list__th--status',
      render: (task) => {
        const isCompleted = task.status === 'Completed';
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
      header: 'Task',
      headerClassName: 'task-list__th--title',
      render: (task) => {
        const isCompleted = task.status === 'Completed';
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
      header: 'Owner',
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
      header: 'Remove',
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
      {/* Search & Filter Toolbar */}
      <div className="task-filter-bar" role="search" aria-label="Filter tasks">
        <Input
          type="text"
          icon={Search}
          containerClassName="task-filter-bar__search"
          placeholder="Search tasks by title, owner, or details..."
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

      {/* Screen-reader live region announcing filter counts */}
      <p className="sr-only" aria-live="polite">
        {isLoading
          ? 'Loading tasks...'
          : error
            ? 'Error loading tasks.'
            : `Showing ${tasks.length} ${tasks.length === 1 ? 'task' : 'tasks'}.`}
      </p>

      {/* Error State vs Data Table (Loading, Data, Empty) */}
      {error && !isLoading && (
        <ErrorAlert
          title="Could not load tasks"
          message={error.message || 'Something went wrong while fetching tasks.'}
          onRetry={onRetry}
          isRetrying={isLoading}
        />
      )}

      {(!error || isLoading) && (
        <DataTable<Task>
          data={tasks}
          columns={columns}
          keyExtractor={(task) => task.id}
          caption="Tasks table"
          isLoading={isLoading}
          rowClassName={(task) =>
            task.status === 'Completed' ? 'task-list__row--completed' : ''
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
              title={searchQuery ? `No tasks found matching "${searchQuery}"` : 'No tasks found'}
              description={
                hasActiveFilters
                  ? 'Try clearing your search or filters, or add a new task.'
                  : 'Your task list is empty. Add your first task to get started.'
              }
              actionLabel="Create Task"
              onAction={onOpenCreateModal}
              onResetFilters={hasActiveFilters ? onResetFilters : null}
            />
          }
        />
      )}

      {/* Subtle Demo Controls bar for testing slow loading and error states */}
      <div className="demo-controls" aria-label="Demo controls">
        <span className="demo-controls__label">Test UI States:</span>
        <label className={`demo-pill ${slowNetwork ? 'demo-pill--active' : ''}`}>
          <input
            type="checkbox"
            checked={slowNetwork}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => onToggleSlowNetwork(e.target.checked)}
          />
          <Clock size={13} aria-hidden="true" />
          <span>Slow Loading (1.5s)</span>
        </label>

        <label className={`demo-pill ${simulateError ? 'demo-pill--danger' : ''}`}>
          <input
            type="checkbox"
            checked={simulateError}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => onToggleSimulateError(e.target.checked)}
          />
          <AlertTriangle size={13} aria-hidden="true" />
          <span>Simulate API Error</span>
        </label>
      </div>
    </div>
  );
}
