import { z } from 'zod';

export const TASK_STATUSES = ['Pending', 'In Progress', 'Completed'] as const;
export const TASK_PRIORITIES = ['Low', 'Medium', 'High'] as const;
export const SORT_FIELDS = ['id', 'created_at', 'priority', 'status', 'title'] as const;
export const SORT_ORDERS = ['asc', 'desc'] as const;

export const taskIdParamsSchema = z.object({
  id: z.coerce.number().int('Task id must be an integer').positive('Task id must be greater than 0')
});

export const listTasksQuerySchema = z.object({
  page: z.coerce.number().int().min(1, 'page must be >= 1').default(1),
  limit: z.coerce.number().int().min(1, 'limit must be >= 1').max(50, 'limit cannot exceed 50').default(10),
  status: z.enum(TASK_STATUSES).optional(),
  priority: z.enum(TASK_PRIORITIES).optional(),
  search: z.string().trim().max(100).optional(),
  sortBy: z.enum(SORT_FIELDS).default('id'),
  sortOrder: z.enum(SORT_ORDERS).default('desc')
});

export const createTaskBodySchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters').max(160),
  description: z.string().trim().max(1000).optional().default(''),
  status: z.enum(TASK_STATUSES).optional().default('Pending'),
  priority: z.enum(TASK_PRIORITIES).optional().default('Medium'),
  assignee: z.string().trim().min(2).max(100).optional().default('Bhushan Bade')
});

export const updateTaskBodySchema = z
  .object({
    title: z.string().trim().min(3, 'Title must be at least 3 characters').max(160).optional(),
    description: z.string().trim().max(1000).optional(),
    status: z.enum(TASK_STATUSES).optional(),
    priority: z.enum(TASK_PRIORITIES).optional(),
    assignee: z.string().trim().min(2).max(100).optional()
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update'
  });

export type ListTasksQuery = z.infer<typeof listTasksQuerySchema>;
export type CreateTaskBody = z.infer<typeof createTaskBodySchema>;
export type UpdateTaskBody = z.infer<typeof updateTaskBodySchema>;
export type TaskIdParams = z.infer<typeof taskIdParamsSchema>;
