import type {
  AuditLogItem,
  AuthUser,
  PaginationMeta,
  ProjectItem,
  TaskJoined,
  TaskPriority,
  TaskStatus,
  TaskSummary
} from '../types';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:4020').replace(/\/$/, '');

async function apiFetch<T>(path: string, token?: string, init?: RequestInit): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };
  const res = await fetch(`${API_BASE}${path}`, { ...init, headers });
  if (res.status === 204) return undefined as T;

  const body = (await res.json()) as T & {
    error?: { message?: string; details?: Array<{ message: string }> };
  };
  if (!res.ok) {
    throw new Error(body.error?.details?.[0]?.message || body.error?.message || `Error ${res.status}`);
  }
  return body;
}

export async function loginRequest(email: string, password: string) {
  const res = await apiFetch<{ data: { user: AuthUser; token: string } }>('/api/auth/login', undefined, {
    method: 'POST',
    body: JSON.stringify({ email, password })
  });
  return res.data;
}

export async function registerRequest(name: string, email: string, password: string) {
  const res = await apiFetch<{ data: { user: AuthUser; token: string } }>('/api/auth/register', undefined, {
    method: 'POST',
    body: JSON.stringify({ name, email, password })
  });
  return res.data;
}

export async function fetchWorkspaceData(
  token: string,
  filters: { page: number; status?: string; projectId?: string; search?: string }
) {
  const qs = new URLSearchParams({ page: String(filters.page), limit: '5' });
  if (filters.status && filters.status !== 'all') qs.set('status', filters.status);
  if (filters.projectId && filters.projectId !== 'all') qs.set('projectId', filters.projectId);
  if (filters.search?.trim()) qs.set('search', filters.search.trim());

  const [tasksRes, projectsRes, usersRes] = await Promise.all([
    apiFetch<{ data: TaskJoined[]; meta: PaginationMeta; summary: TaskSummary }>(
      `/api/tasks?${qs.toString()}`,
      token
    ),
    apiFetch<{ data: ProjectItem[] }>('/api/projects', token),
    apiFetch<{ data: AuthUser[] }>('/api/users', token)
  ]);

  return {
    tasks: tasksRes.data,
    meta: tasksRes.meta,
    summary: tasksRes.summary,
    projects: projectsRes.data,
    users: usersRes.data
  };
}

export async function fetchAuditLogs(token: string) {
  const res = await apiFetch<{ data: AuditLogItem[] }>('/api/audit-logs', token);
  return res.data;
}

export async function createTaskRequest(
  token: string,
  payload: { projectId: number; assigneeId: number | null; title: string; priority: TaskPriority }
) {
  const res = await apiFetch<{ data: TaskJoined }>('/api/tasks', token, {
    method: 'POST',
    body: JSON.stringify(payload)
  });
  return res.data;
}

export async function updateTaskStatusRequest(token: string, id: number, status: TaskStatus) {
  const res = await apiFetch<{ data: TaskJoined }>(`/api/tasks/${id}`, token, {
    method: 'PATCH',
    body: JSON.stringify({ status })
  });
  return res.data;
}

export async function deleteTaskRequest(token: string, id: number) {
  await apiFetch<void>(`/api/tasks/${id}`, token, { method: 'DELETE' });
}
