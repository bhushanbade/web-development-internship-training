import { z } from 'zod';
import type { Queryable } from './db/database.js';

export const listQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  status: z.enum(['Pending', 'In Progress', 'Completed']).optional(),
  priority: z.enum(['Low', 'Medium', 'High']).optional()
});

export const createTaskSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters').max(160),
  description: z.string().trim().max(500).optional().default(''),
  priority: z.enum(['Low', 'Medium', 'High']).optional().default('Medium'),
  assignee: z.string().trim().min(2).max(100).optional().default('Bhushan Bade')
});

export const idParamSchema = z.object({
  id: z.coerce.number().int().positive('Task id must be positive')
});

export const updateTaskSchema = z
  .object({
    title: z.string().trim().min(3).max(160).optional(),
    status: z.enum(['Pending', 'In Progress', 'Completed']).optional(),
    priority: z.enum(['Low', 'Medium', 'High']).optional()
  })
  .refine((data) => Object.keys(data).length > 0, { message: 'Provide at least one field' });

export interface TaskRow {
  id: number;
  title: string;
  description: string;
  status: string;
  priority: string;
  assignee: string;
  created_at: string;
  updated_at: string;
}

export class TaskRepository {
  constructor(private readonly db: Queryable) {}

  async listPaginated(query: z.infer<typeof listQuerySchema>) {
    const clauses: string[] = [];
    const params: unknown[] = [];
    if (query.status) {
      params.push(query.status);
      clauses.push(`status = $${params.length}`);
    }
    if (query.priority) {
      params.push(query.priority);
      clauses.push(`priority = $${params.length}`);
    }
    const whereSql = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
    const countRes = await this.db.query<{ total: number }>(
      `SELECT COUNT(*)::int AS total FROM tasks ${whereSql}`,
      params
    );
    const total = Number(countRes.rows[0]?.total ?? 0);
    const offset = (query.page - 1) * query.limit;
    const rowsRes = await this.db.query<TaskRow>(
      `SELECT * FROM tasks ${whereSql} ORDER BY id DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
      [...params, query.limit, offset]
    );
    const totalPages = total === 0 ? 0 : Math.ceil(total / query.limit);

    return {
      data: rowsRes.rows,
      meta: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages,
        hasNextPage: query.page < totalPages,
        hasPrevPage: query.page > 1 && totalPages > 0
      }
    };
  }

  async create(input: z.infer<typeof createTaskSchema>): Promise<TaskRow> {
    const res = await this.db.query<TaskRow>(
      `INSERT INTO tasks (title, description, priority, assignee)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [input.title, input.description, input.priority, input.assignee]
    );
    return res.rows[0];
  }

  async update(id: number, input: z.infer<typeof updateTaskSchema>): Promise<TaskRow | null> {
    const existingRes = await this.db.query<TaskRow>('SELECT * FROM tasks WHERE id = $1', [id]);
    const existing = existingRes.rows[0];
    if (!existing) return null;
    const res = await this.db.query<TaskRow>(
      `UPDATE tasks SET title = $1, status = $2, priority = $3, updated_at = NOW()
       WHERE id = $4 RETURNING *`,
      [input.title ?? existing.title, input.status ?? existing.status, input.priority ?? existing.priority, id]
    );
    return res.rows[0] ?? null;
  }

  async delete(id: number): Promise<boolean> {
    const res = await this.db.query('DELETE FROM tasks WHERE id = $1 RETURNING id', [id]);
    return (res.rowCount ?? res.rows.length) > 0;
  }
}
