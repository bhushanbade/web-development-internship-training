import { z } from 'zod';

export const TASK_STATUSES = ['Pending', 'In Progress', 'Completed'] as const;
export const TASK_PRIORITIES = ['Low', 'Medium', 'High'] as const;

export const listQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(25).default(3),
  status: z.enum(TASK_STATUSES).optional(),
  search: z.string().trim().max(100).optional()
});

export const idParamSchema = z.object({
  id: z.coerce.number().int().positive('Task id must be a positive integer')
});

export const createTaskSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters').max(160),
  description: z.string().trim().max(500).optional().default(''),
  priority: z.enum(TASK_PRIORITIES).optional().default('Medium'),
  assignee: z.string().trim().min(2, 'Assignee must be at least 2 characters').max(100).optional().default('Bhushan Bade')
});

export const updateTaskSchema = z
  .object({
    title: z.string().trim().min(3).max(160).optional(),
    status: z.enum(TASK_STATUSES).optional(),
    priority: z.enum(TASK_PRIORITIES).optional()
  })
  .refine((v) => Object.keys(v).length > 0, { message: 'Provide at least one field to update' });

export type ListQuery = z.infer<typeof listQuerySchema>;
export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
