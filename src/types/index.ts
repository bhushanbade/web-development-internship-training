/**
 * PugArch OpsHub — TypeScript Type Definitions (Day 3)
 * 
 * Demonstrates:
 * 1. Primitive & Literal Types: Specific string unions enforcing domain values.
 * 2. Interfaces vs Type Aliases: Structured entity models and reusable type compositions.
 * 3. Generic Types: Reusable API contracts and pagination responses.
 * 4. Component Props & Event Types: Strict contracts for React components and handlers.
 */

// =============================================================================
// 1. Literal & Union Types
// =============================================================================

export type TaskStatus = 'In Progress' | 'Completed' | 'Pending';

export type TaskPriority = 'Low' | 'Medium' | 'High';

export type TaskCategory = 
  | 'Frontend' 
  | 'Backend' 
  | 'Database' 
  | 'Architecture' 
  | 'Testing' 
  | 'Training';

export type TimeframePeriod = 'today' | 'week' | 'month';

export type NavigationTab = 'overview' | 'tasks' | 'team' | 'analytics' | 'settings';

export type BadgeVariant = 'success' | 'warning' | 'danger' | 'info' | 'neutral';

export type BadgeSize = 'small' | 'medium';

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost';

export type ButtonSize = 'small' | 'medium' | 'large';

export type ToastType = 'success' | 'error' | 'info';

export type SkeletonVariant = 'text' | 'pill' | 'avatar' | 'card';

export type TrendDirection = 'positive' | 'negative' | 'neutral';

// =============================================================================
// 2. Entity Interfaces & Data Models
// =============================================================================

export interface Task {
  id: number;
  title: string;
  category: TaskCategory;
  assignee: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: string;
  description?: string;
  createdAt?: string;
}

export interface CreateTaskDTO {
  title: string;
  category: TaskCategory;
  priority: TaskPriority;
  assignee: string;
  dueDate: string;
  description: string;
  status?: TaskStatus;
}

export interface UserProfile {
  name: string;
  role: string;
  initials: string;
}

export interface TeamMember {
  name: string;
  role: string;
  focus: string;
  avatar: string;
}

export interface NavigationItem {
  id: NavigationTab;
  label: string;
  icon: string;
  badge: string | null;
}

export interface PeriodTrends {
  totalTasks: string;
  completedTasks: string;
  activeProjects: string;
  teamAvailability: string;
}

export interface PeriodStats {
  totalTasks: number;
  completedTasks: number;
  activeProjects: number;
  teamAvailability: string;
  trends: PeriodTrends;
}

export interface StatsDatabase {
  today: PeriodStats;
  week: PeriodStats;
  month: PeriodStats;
}

// =============================================================================
// 3. API Contract Interfaces & Generic Types
// =============================================================================

export interface TaskFilterParams {
  search?: string;
  status?: string;
  priority?: string;
  category?: string;
  delayMs?: number;
  simulateError?: boolean;
  signal?: AbortSignal | null;
}

export interface FetchTasksResponse {
  data: Task[];
  total: number;
  timestamp: string;
}

export interface DeleteTaskResponse {
  success: boolean;
  id: number;
}

export interface ToastState {
  message: string;
  type: ToastType;
}

// =============================================================================
// 4. Form State & Validation Interfaces
// =============================================================================

export interface TaskFormValues {
  title: string;
  category: TaskCategory;
  priority: TaskPriority;
  assignee: string;
  dueDate: string;
  description: string;
}

export type TaskFormErrors = Partial<Record<keyof TaskFormValues, string>>;

export type TaskFormTouched = Partial<Record<keyof TaskFormValues, boolean>>;
