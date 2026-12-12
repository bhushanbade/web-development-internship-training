export type UserRole = 'admin' | 'manager' | 'intern';
export type TaskStatus = 'Pending' | 'In Progress' | 'Completed';
export type TaskPriority = 'Low' | 'Medium' | 'High';

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
}

export interface ProjectItem {
  id: number;
  name: string;
  description: string;
  status: string;
  task_count: number;
}

export interface TaskJoined {
  id: number;
  project_id: number;
  project_name: string;
  assignee_id: number | null;
  assignee_name: string | null;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  due_date: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface TaskSummary {
  total: number;
  completed: number;
  in_progress: number;
  pending: number;
}

export interface AuditLogItem {
  id: number;
  action: string;
  entity_type: string;
  entity_id: number;
  summary: string;
  actor_name: string | null;
  actor_role: string | null;
  created_at: string;
}
