import { AppError } from '../middleware/errorHandler.js';
import type { CreateTaskInput, Task, TaskPriority, TaskStatus, UpdateTaskInput } from '../types/task.js';

const VALID_PRIORITIES: TaskPriority[] = ['Low', 'Medium', 'High'];
const VALID_STATUSES: TaskStatus[] = ['Pending', 'In Progress', 'Completed'];

let nextId = 3;
let tasks: Task[] = [
  {
    id: 1,
    title: 'Design Express router/controller/service layers',
    description: 'Separate HTTP handling from business logic.',
    status: 'Completed',
    priority: 'High',
    assignee: 'Bhushan Bade',
    createdAt: '2026-12-06T09:00:00.000Z',
    updatedAt: '2026-12-06T09:00:00.000Z'
  },
  {
    id: 2,
    title: 'Add centralized error middleware',
    description: 'Return consistent JSON error contracts with proper HTTP status codes.',
    status: 'In Progress',
    priority: 'Medium',
    assignee: 'Alex Rivera',
    createdAt: '2026-12-06T09:30:00.000Z',
    updatedAt: '2026-12-06T09:30:00.000Z'
  }
];

export function resetTaskStore(): void {
  nextId = 3;
  tasks = [
    {
      id: 1,
      title: 'Design Express router/controller/service layers',
      description: 'Separate HTTP handling from business logic.',
      status: 'Completed',
      priority: 'High',
      assignee: 'Bhushan Bade',
      createdAt: '2026-12-06T09:00:00.000Z',
      updatedAt: '2026-12-06T09:00:00.000Z'
    },
    {
      id: 2,
      title: 'Add centralized error middleware',
      description: 'Return consistent JSON error contracts with proper HTTP status codes.',
      status: 'In Progress',
      priority: 'Medium',
      assignee: 'Alex Rivera',
      createdAt: '2026-12-06T09:30:00.000Z',
      updatedAt: '2026-12-06T09:30:00.000Z'
    }
  ];
}

export function listTasks(statusFilter?: string): Task[] {
  if (statusFilter) {
    return tasks.filter((t) => t.status.toLowerCase() === statusFilter.toLowerCase());
  }
  return [...tasks];
}

export function getTaskById(id: number): Task {
  const found = tasks.find((t) => t.id === id);
  if (!found) {
    throw new AppError(`Task with id ${id} not found`, 404);
  }
  return found;
}

export function createTask(input: CreateTaskInput): Task {
  if (!input.title || input.title.trim().length < 3) {
    throw new AppError('Title must be at least 3 characters long', 400);
  }
  const priority = input.priority ?? 'Medium';
  if (!VALID_PRIORITIES.includes(priority)) {
    throw new AppError('Priority must be Low, Medium, or High', 400);
  }

  const now = new Date().toISOString();
  const created: Task = {
    id: nextId++,
    title: input.title.trim(),
    description: input.description?.trim() ?? '',
    status: 'Pending',
    priority,
    assignee: input.assignee?.trim() || 'Bhushan Bade',
    createdAt: now,
    updatedAt: now
  };
  tasks = [created, ...tasks];
  return created;
}

export function updateTask(id: number, input: UpdateTaskInput): Task {
  const index = tasks.findIndex((t) => t.id === id);
  if (index === -1) {
    throw new AppError(`Task with id ${id} not found`, 404);
  }
  if (input.title !== undefined && input.title.trim().length < 3) {
    throw new AppError('Title must be at least 3 characters long', 400);
  }
  if (input.status !== undefined && !VALID_STATUSES.includes(input.status)) {
    throw new AppError('Status must be Pending, In Progress, or Completed', 400);
  }
  if (input.priority !== undefined && !VALID_PRIORITIES.includes(input.priority)) {
    throw new AppError('Priority must be Low, Medium, or High', 400);
  }

  const current = tasks[index];
  const updated: Task = {
    ...current,
    title: input.title !== undefined ? input.title.trim() : current.title,
    description: input.description !== undefined ? input.description.trim() : current.description,
    status: input.status ?? current.status,
    priority: input.priority ?? current.priority,
    assignee: input.assignee !== undefined ? input.assignee.trim() : current.assignee,
    updatedAt: new Date().toISOString()
  };

  tasks[index] = updated;
  return updated;
}

export function deleteTask(id: number): void {
  const index = tasks.findIndex((t) => t.id === id);
  if (index === -1) {
    throw new AppError(`Task with id ${id} not found`, 404);
  }
  tasks.splice(index, 1);
}
