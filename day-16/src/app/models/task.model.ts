export type TaskStatus = 'Pending' | 'In Progress' | 'Completed';
export type TaskPriority = 'Low' | 'Medium' | 'High';

export interface TaskItem {
  id: number;
  title: string;
  description: string;
  priority: TaskPriority;
  status: TaskStatus;
  assignee: string;
  dueDate: string;
}

export interface CreateTaskPayload {
  title: string;
  description: string;
  priority: TaskPriority;
  assignee: string;
  dueDate: string;
}

export interface TaskListResponse {
  data: TaskItem[];
  total: number;
}

export interface SingleTaskResponse {
  data: TaskItem;
}
