/**
 * API Service for PugArch OpsHub — Typed with TypeScript (Day 3)
 * 
 * Demonstrates:
 * 1. Strict parameter typing with interfaces and optional fields (TaskFilterParams).
 * 2. Return type annotations using Promises with concrete data models (Promise<FetchTasksResponse>).
 * 3. Generic error handling and AbortSignal typing.
 */

import { 
  Task, 
  TaskStatus, 
  CreateTaskDTO, 
  TaskFilterParams, 
  FetchTasksResponse, 
  DeleteTaskResponse 
} from '../types';
import { initialTasks } from '../data/mockData';

let tasksDatabase: Task[] = [...initialTasks];

/**
 * Fetch tasks with search, filters, pagination, and AbortSignal support.
 */
export async function fetchTasks({
  search = '',
  status = 'all',
  priority = 'all',
  category = 'all',
  delayMs = 500,
  simulateError = false,
  signal = null
}: TaskFilterParams = {}): Promise<FetchTasksResponse> {
  return new Promise<FetchTasksResponse>((resolve, reject) => {
    // Check if request was already aborted before starting
    if (signal?.aborted) {
      return reject(new DOMException('Request was aborted by the client', 'AbortError'));
    }

    const timer = setTimeout(() => {
      // Simulate server error if requested
      if (simulateError) {
        return reject(new Error('HTTP 500: Internal Server Error. The tasks microservice failed to respond.'));
      }

      // Filter tasks in memory
      let result: Task[] = [...tasksDatabase];

      if (search.trim()) {
        const query = search.trim().toLowerCase();
        result = result.filter(
          (t) =>
            t.title.toLowerCase().includes(query) ||
            t.assignee.toLowerCase().includes(query) ||
            (t.description && t.description.toLowerCase().includes(query)) ||
            t.category.toLowerCase().includes(query)
        );
      }

      if (status !== 'all') {
        result = result.filter((t) => t.status.toLowerCase() === status.toLowerCase());
      }

      if (priority !== 'all') {
        result = result.filter((t) => t.priority.toLowerCase() === priority.toLowerCase());
      }

      if (category !== 'all') {
        result = result.filter((t) => t.category.toLowerCase() === category.toLowerCase());
      }

      resolve({
        data: result,
        total: result.length,
        timestamp: new Date().toISOString()
      });
    }, delayMs);

    // Attach abort listener for useEffect cleanup
    if (signal) {
      signal.addEventListener('abort', () => {
        clearTimeout(timer);
        reject(new DOMException('Request was aborted by the client', 'AbortError'));
      });
    }
  });
}

/**
 * Create a new task (POST /api/tasks simulation).
 */
export async function createTask(
  taskData: CreateTaskDTO,
  { delayMs = 600, simulateError = false, signal = null }: { delayMs?: number; simulateError?: boolean; signal?: AbortSignal | null } = {}
): Promise<Task> {
  return new Promise<Task>((resolve, reject) => {
    if (signal?.aborted) {
      return reject(new DOMException('Request aborted', 'AbortError'));
    }

    const timer = setTimeout(() => {
      if (simulateError) {
        return reject(new Error('HTTP 422: Unprocessable Entity. Server-side validation rejected the payload.'));
      }

      const newTask: Task = {
        ...taskData,
        id: Date.now(),
        status: taskData.status || 'In Progress',
        createdAt: new Date().toISOString()
      };

      tasksDatabase = [newTask, ...tasksDatabase];
      resolve(newTask);
    }, delayMs);

    if (signal) {
      signal.addEventListener('abort', () => {
        clearTimeout(timer);
        reject(new DOMException('Request aborted', 'AbortError'));
      });
    }
  });
}

/**
 * Update task status (PATCH /api/tasks/:id simulation).
 */
export async function updateTaskStatus(
  taskId: number, 
  newStatus: TaskStatus, 
  { delayMs = 300 }: { delayMs?: number } = {}
): Promise<Task> {
  return new Promise<Task>((resolve, reject) => {
    setTimeout(() => {
      const taskIndex = tasksDatabase.findIndex((t) => t.id === taskId);
      if (taskIndex === -1) {
        return reject(new Error('Task not found'));
      }

      tasksDatabase[taskIndex] = {
        ...tasksDatabase[taskIndex],
        status: newStatus
      };

      resolve(tasksDatabase[taskIndex]);
    }, delayMs);
  });
}

/**
 * Delete a task (DELETE /api/tasks/:id simulation).
 */
export async function deleteTask(
  taskId: number, 
  { delayMs = 300 }: { delayMs?: number } = {}
): Promise<DeleteTaskResponse> {
  return new Promise<DeleteTaskResponse>((resolve) => {
    setTimeout(() => {
      tasksDatabase = tasksDatabase.filter((t) => t.id !== taskId);
      resolve({ success: true, id: taskId });
    }, delayMs);
  });
}
