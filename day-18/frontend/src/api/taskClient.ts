import type { ApiErrorEnvelope, PaginatedTasksResponse, TaskItem, TaskPriority, TaskStatus } from '../types';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:4018').replace(/\/$/, '');

async function parseJsonOrThrow<T>(response: Response): Promise<T> {
  if (response.status === 204) {
    return undefined as T;
  }

  const body = (await response.json()) as T & ApiErrorEnvelope;
  if (!response.ok) {
    const detailMsg = body.error?.details?.[0]?.message;
    throw new Error(detailMsg || body.error?.message || `API request failed (${response.status})`);
  }
  return body;
}

export async function fetchPaginatedTasks(params: {
  page: number;
  limit: number;
  status?: string;
  search?: string;
  signal?: AbortSignal;
}): Promise<PaginatedTasksResponse> {
  const qs = new URLSearchParams({
    page: String(params.page),
    limit: String(params.limit)
  });
  if (params.status && params.status !== 'all') qs.set('status', params.status);
  if (params.search && params.search.trim()) qs.set('search', params.search.trim());

  const res = await fetch(`${API_BASE_URL}/api/tasks?${qs.toString()}`, {
    signal: params.signal
  });
  return parseJsonOrThrow<PaginatedTasksResponse>(res);
}

export async function createTaskRequest(payload: {
  title: string;
  priority: TaskPriority;
  assignee: string;
}): Promise<TaskItem> {
  const res = await fetch(`${API_BASE_URL}/api/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const body = await parseJsonOrThrow<{ data: TaskItem }>(res);
  return body.data;
}

export async function updateTaskStatusRequest(id: number, status: TaskStatus): Promise<TaskItem> {
  const res = await fetch(`${API_BASE_URL}/api/tasks/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status })
  });
  const body = await parseJsonOrThrow<{ data: TaskItem }>(res);
  return body.data;
}

export async function deleteTaskRequest(id: number): Promise<void> {
  const res = await fetch(`${API_BASE_URL}/api/tasks/${id}`, {
    method: 'DELETE'
  });
  await parseJsonOrThrow<void>(res);
}
