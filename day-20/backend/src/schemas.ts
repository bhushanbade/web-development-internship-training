import { z, type ZodTypeAny } from 'zod';
import { ApiError } from './middleware/auth.js';

export const TASK_STATUSES = ['Pending', 'In Progress', 'Completed'] as const;
export const TASK_PRIORITIES = ['Low', 'Medium', 'High'] as const;

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
  email: z.string().trim().email('Valid email address required'),
  password: z.string().min(8, 'Password must be at least 8 characters').max(100)
});

export const loginSchema = z.object({
  email: z.string().trim().email('Valid email required'),
  password: z.string().min(1, 'Password is required')
});

export const listTasksQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(25).default(6),
  status: z.enum(TASK_STATUSES).optional(),
  priority: z.enum(TASK_PRIORITIES).optional(),
  projectId: z.coerce.number().int().positive().optional(),
  search: z.string().trim().max(100).optional()
});

export const idParamSchema = z.object({
  id: z.coerce.number().int().positive('Invalid task id')
});

export const createTaskSchema = z.object({
  projectId: z.coerce.number().int().positive('projectId is required'),
  assigneeId: z.coerce.number().int().positive().nullable().optional(),
  title: z.string().trim().min(3, 'Title must be at least 3 characters').max(160),
  description: z.string().trim().max(1000).optional().default(''),
  priority: z.enum(TASK_PRIORITIES).optional().default('Medium'),
  dueDate: z.string().trim().min(4).max(20).optional().default('2026-12-20')
});

export const updateTaskSchema = z
  .object({
    title: z.string().trim().min(3).max(160).optional(),
    status: z.enum(TASK_STATUSES).optional(),
    priority: z.enum(TASK_PRIORITIES).optional(),
    assigneeId: z.coerce.number().int().positive().nullable().optional()
  })
  .refine((v) => Object.keys(v).length > 0, { message: 'Provide at least one field to update' });

export function parseOrThrow<T>(schema: ZodTypeAny, input: unknown, prefix: string): T {
  const result = schema.safeParse(input);
  if (!result.success) {
    throw new ApiError(
      'Validation failed.',
      400,
      'VALIDATION_ERROR',
      result.error.issues.map((i) => ({
        field: i.path.length ? `${prefix}.${i.path.join('.')}` : prefix,
        message: i.message
      }))
    );
  }
  return result.data as T;
}
