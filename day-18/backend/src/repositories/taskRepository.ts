import type { Queryable } from '../db/database.js';
import type { CreateTaskInput, ListQuery, UpdateTaskInput } from '../schemas/taskSchemas.js';

export interface TaskRow {
  id: number;
  title: string;
  description: string;
  status: 'Pending' | 'In Progress' | 'Completed';
  priority: 'Low' | 'Medium' | 'High';
  assignee: string;
  created_at: string;
  updated_at: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export class TaskRepository {
  constructor(private readonly db: Queryable) {}

  async list(query: ListQuery): Promise<{ items: TaskRow[]; meta: PaginationMeta }> {
    const clauses: string[] = [];
    const params: unknown[] = [];

    if (query.status) {
      params.push(query.status);
      clauses.push(`status = $${params.length}`);
    }

    if (query.search) {
      params.push(`%${query.search}%`);
      clauses.push(`(title ILIKE $${params.length} OR assignee ILIKE $${params.length})`);
    }

    const whereSql = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';
    const countRes = await this.db.query<{ total: string | number }>(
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
      items: rowsRes.rows,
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

  async findById(id: number): Promise<TaskRow | null> {
    const res = await this.db.query<TaskRow>('SELECT * FROM tasks WHERE id = $1', [id]);
    return res.rows[0] ?? null;
  }

  async create(input: CreateTaskInput): Promise<TaskRow> {
    const res = await this.db.query<TaskRow>(
      `INSERT INTO tasks (title, description, priority, assignee)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [input.title, input.description, input.priority, input.assignee]
    );
    return res.rows[0];
  }

  async update(id: number, input: UpdateTaskInput): Promise<TaskRow | null> {
    const existing = await this.findById(id);
    if (!existing) return null;

    const res = await this.db.query<TaskRow>(
      `UPDATE tasks
       SET title = $1, status = $2, priority = $3, updated_at = NOW()
       WHERE id = $4
       RETURNING *`,
      [
        input.title ?? existing.title,
        input.status ?? existing.status,
        input.priority ?? existing.priority,
        id
      ]
    );
    return res.rows[0] ?? null;
  }

  async delete(id: number): Promise<boolean> {
    const res = await this.db.query('DELETE FROM tasks WHERE id = $1 RETURNING id', [id]);
    return (res.rowCount ?? res.rows.length) > 0;
  }
}
