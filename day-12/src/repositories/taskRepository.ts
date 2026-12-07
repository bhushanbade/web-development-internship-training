import type { Queryable } from '../db/pool.js';
import type { CreateTaskBody, ListTasksQuery, UpdateTaskBody } from '../schemas/taskSchemas.js';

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

const SORT_COLUMN_WHITELIST: Record<ListTasksQuery['sortBy'], string> = {
  id: 'id',
  created_at: 'created_at',
  priority: 'priority',
  status: 'status',
  title: 'title'
};

export class TaskRepository {
  constructor(private readonly db: Queryable) {}

  async findPaginated(query: ListTasksQuery): Promise<{ items: TaskRow[]; meta: PaginationMeta }> {
    const conditions: string[] = [];
    const params: unknown[] = [];

    if (query.status) {
      params.push(query.status);
      conditions.push(`status = $${params.length}`);
    }

    if (query.priority) {
      params.push(query.priority);
      conditions.push(`priority = $${params.length}`);
    }

    if (query.search && query.search.length > 0) {
      params.push(`%${query.search}%`);
      conditions.push(`(title ILIKE $${params.length} OR assignee ILIKE $${params.length})`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const countRes = await this.db.query<{ total: string | number }>(
      `SELECT COUNT(*)::int AS total FROM tasks ${whereClause}`,
      params
    );
    const total = Number(countRes.rows[0]?.total ?? 0);

    const sortColumn = SORT_COLUMN_WHITELIST[query.sortBy];
    const sortDirection = query.sortOrder === 'asc' ? 'ASC' : 'DESC';
    const offset = (query.page - 1) * query.limit;

    const listParams = [...params, query.limit, offset];
    const limitIdx = params.length + 1;
    const offsetIdx = params.length + 2;

    const rowsRes = await this.db.query<TaskRow>(
      `SELECT * FROM tasks ${whereClause}
       ORDER BY ${sortColumn} ${sortDirection}
       LIMIT $${limitIdx} OFFSET $${offsetIdx}`,
      listParams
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

  async create(input: CreateTaskBody): Promise<TaskRow> {
    const res = await this.db.query<TaskRow>(
      `INSERT INTO tasks (title, description, status, priority, assignee)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [input.title, input.description, input.status, input.priority, input.assignee]
    );
    return res.rows[0];
  }

  async update(id: number, input: UpdateTaskBody): Promise<TaskRow | null> {
    const existing = await this.findById(id);
    if (!existing) return null;

    const res = await this.db.query<TaskRow>(
      `UPDATE tasks
       SET title = $1, description = $2, status = $3, priority = $4, assignee = $5, updated_at = NOW()
       WHERE id = $6
       RETURNING *`,
      [
        input.title ?? existing.title,
        input.description ?? existing.description,
        input.status ?? existing.status,
        input.priority ?? existing.priority,
        input.assignee ?? existing.assignee,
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
