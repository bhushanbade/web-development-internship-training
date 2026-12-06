import type { Queryable } from '../db/pool.js';

export type TaskStatus = 'Pending' | 'In Progress' | 'Completed';
export type TaskPriority = 'Low' | 'Medium' | 'High';

export interface TaskRow {
  id: number;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  assignee: string;
  created_by: number | null;
  created_at: string;
  updated_at: string;
}

export class TaskRepository {
  constructor(private readonly db: Queryable) {}

  async findAll(status?: string): Promise<TaskRow[]> {
    if (status) {
      const res = await this.db.query<TaskRow>(
        'SELECT * FROM tasks WHERE status = $1 ORDER BY id DESC',
        [status]
      );
      return res.rows;
    }
    const res = await this.db.query<TaskRow>('SELECT * FROM tasks ORDER BY id DESC');
    return res.rows;
  }

  async findById(id: number): Promise<TaskRow | null> {
    const res = await this.db.query<TaskRow>('SELECT * FROM tasks WHERE id = $1', [id]);
    return res.rows[0] ?? null;
  }

  async create(input: {
    title: string;
    description?: string;
    priority?: TaskPriority;
    assignee?: string;
    createdBy: number;
  }): Promise<TaskRow> {
    const res = await this.db.query<TaskRow>(
      `INSERT INTO tasks (title, description, priority, assignee, created_by)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [
        input.title.trim(),
        input.description?.trim() ?? '',
        input.priority ?? 'Medium',
        input.assignee?.trim() || 'Bhushan Bade',
        input.createdBy
      ]
    );
    return res.rows[0];
  }

  async update(
    id: number,
    input: { title?: string; description?: string; status?: TaskStatus; priority?: TaskPriority }
  ): Promise<TaskRow | null> {
    const existing = await this.findById(id);
    if (!existing) return null;

    const res = await this.db.query<TaskRow>(
      `UPDATE tasks
       SET title = $1, description = $2, status = $3, priority = $4, updated_at = NOW()
       WHERE id = $5
       RETURNING *`,
      [
        input.title !== undefined ? input.title.trim() : existing.title,
        input.description !== undefined ? input.description.trim() : existing.description,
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
