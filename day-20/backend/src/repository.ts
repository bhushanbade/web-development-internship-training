import type { Queryable } from './db/database.js';
import type { UserRole } from './middleware/auth.js';

export interface PublicUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  created_at: string;
}

export interface UserWithPassword extends PublicUser {
  password_hash: string;
}

export interface TaskJoinedRow {
  id: number;
  project_id: number;
  project_name: string;
  assignee_id: number | null;
  assignee_name: string | null;
  title: string;
  description: string;
  status: 'Pending' | 'In Progress' | 'Completed';
  priority: 'Low' | 'Medium' | 'High';
  due_date: string;
  created_at: string;
  updated_at: string;
}

export class CapstoneRepository {
  constructor(private readonly db: Queryable) {}

  async findUserByEmail(email: string): Promise<UserWithPassword | null> {
    const res = await this.db.query<UserWithPassword>(
      'SELECT id, name, email, password_hash, role, created_at FROM users WHERE email = $1',
      [email.trim().toLowerCase()]
    );
    return res.rows[0] ?? null;
  }

  async findPublicUserById(id: number): Promise<PublicUser | null> {
    const res = await this.db.query<PublicUser>(
      'SELECT id, name, email, role, created_at FROM users WHERE id = $1',
      [id]
    );
    return res.rows[0] ?? null;
  }

  async listPublicUsers(): Promise<PublicUser[]> {
    const res = await this.db.query<PublicUser>(
      'SELECT id, name, email, role, created_at FROM users ORDER BY id ASC'
    );
    return res.rows;
  }

  async createUser(input: {
    name: string;
    email: string;
    passwordHash: string;
    role: UserRole;
  }): Promise<PublicUser> {
    const res = await this.db.query<PublicUser>(
      `INSERT INTO users (name, email, password_hash, role)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, email, role, created_at`,
      [input.name.trim(), input.email.trim().toLowerCase(), input.passwordHash, input.role]
    );
    return res.rows[0];
  }

  async listProjects() {
    const res = await this.db.query<{
      id: number;
      name: string;
      description: string;
      status: string;
      task_count: number;
    }>(`
      SELECT p.id, p.name, p.description, p.status, COUNT(t.id)::int AS task_count
      FROM projects p
      LEFT JOIN tasks t ON t.project_id = p.id
      GROUP BY p.id, p.name, p.description, p.status
      ORDER BY p.id ASC
    `);
    return res.rows;
  }

  async projectExists(projectId: number): Promise<boolean> {
    const res = await this.db.query('SELECT id FROM projects WHERE id = $1', [projectId]);
    return res.rows.length > 0;
  }

  async listTasks(query: {
    page: number;
    limit: number;
    status?: string;
    priority?: string;
    projectId?: number;
    search?: string;
  }) {
    const clauses: string[] = [];
    const params: unknown[] = [];

    if (query.status) {
      params.push(query.status);
      clauses.push(`t.status = $${params.length}`);
    }
    if (query.priority) {
      params.push(query.priority);
      clauses.push(`t.priority = $${params.length}`);
    }
    if (query.projectId) {
      params.push(query.projectId);
      clauses.push(`t.project_id = $${params.length}`);
    }
    if (query.search) {
      params.push(`%${query.search}%`);
      clauses.push(`(t.title ILIKE $${params.length} OR COALESCE(u.name, '') ILIKE $${params.length})`);
    }

    const whereSql = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
    const countRes = await this.db.query<{ total: number }>(
      `SELECT COUNT(*)::int AS total
       FROM tasks t
       LEFT JOIN users u ON u.id = t.assignee_id
       ${whereSql}`,
      params
    );
    const total = Number(countRes.rows[0]?.total ?? 0);

    const offset = (query.page - 1) * query.limit;
    const rowsRes = await this.db.query<TaskJoinedRow>(
      `SELECT t.*, p.name AS project_name, u.name AS assignee_name
       FROM tasks t
       INNER JOIN projects p ON p.id = t.project_id
       LEFT JOIN users u ON u.id = t.assignee_id
       ${whereSql}
       ORDER BY t.id DESC
       LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
      [...params, query.limit, offset]
    );

    const summaryRes = await this.db.query<{
      total: number;
      completed: number;
      in_progress: number;
      pending: number;
    }>(`
      SELECT
        COUNT(*)::int AS total,
        COUNT(*) FILTER (WHERE status = 'Completed')::int AS completed,
        COUNT(*) FILTER (WHERE status = 'In Progress')::int AS in_progress,
        COUNT(*) FILTER (WHERE status = 'Pending')::int AS pending
      FROM tasks
    `);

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
      },
      summary: summaryRes.rows[0] ?? { total: 0, completed: 0, in_progress: 0, pending: 0 }
    };
  }

  async findTaskJoinedById(id: number): Promise<TaskJoinedRow | null> {
    const res = await this.db.query<TaskJoinedRow>(
      `SELECT t.*, p.name AS project_name, u.name AS assignee_name
       FROM tasks t
       INNER JOIN projects p ON p.id = t.project_id
       LEFT JOIN users u ON u.id = t.assignee_id
       WHERE t.id = $1`,
      [id]
    );
    return res.rows[0] ?? null;
  }

  async createTask(
    input: {
      projectId: number;
      assigneeId?: number | null;
      title: string;
      description: string;
      priority: 'Low' | 'Medium' | 'High';
      dueDate: string;
    },
    actorId: number
  ): Promise<TaskJoinedRow> {
    const res = await this.db.query<{ id: number }>(
      `INSERT INTO tasks (project_id, assignee_id, title, description, priority, due_date)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id`,
      [input.projectId, input.assigneeId ?? null, input.title, input.description, input.priority, input.dueDate]
    );
    const id = res.rows[0].id;
    await this.recordAudit(actorId, 'CREATE_TASK', 'task', id, `Created task "${input.title}"`);
    return (await this.findTaskJoinedById(id))!;
  }

  async updateTask(
    id: number,
    input: { title?: string; status?: string; priority?: string; assigneeId?: number | null },
    actorId: number
  ): Promise<TaskJoinedRow | null> {
    const existing = await this.findTaskJoinedById(id);
    if (!existing) return null;

    await this.db.query(
      `UPDATE tasks
       SET title = $1, status = $2, priority = $3, assignee_id = $4, updated_at = NOW()
       WHERE id = $5`,
      [
        input.title ?? existing.title,
        input.status ?? existing.status,
        input.priority ?? existing.priority,
        input.assigneeId !== undefined ? input.assigneeId : existing.assignee_id,
        id
      ]
    );

    await this.recordAudit(actorId, 'UPDATE_TASK', 'task', id, `Updated task #${id}`);
    return this.findTaskJoinedById(id);
  }

  async deleteTask(id: number, actorId: number): Promise<boolean> {
    const existing = await this.findTaskJoinedById(id);
    if (!existing) return false;
    await this.db.query('DELETE FROM tasks WHERE id = $1', [id]);
    await this.recordAudit(actorId, 'DELETE_TASK', 'task', id, `Deleted task "${existing.title}"`);
    return true;
  }

  async recordAudit(
    actorId: number,
    action: string,
    entityType: string,
    entityId: number,
    summary: string
  ): Promise<void> {
    await this.db.query(
      `INSERT INTO audit_logs (actor_id, action, entity_type, entity_id, summary)
       VALUES ($1, $2, $3, $4, $5)`,
      [actorId, action, entityType, entityId, summary]
    );
  }

  async listRecentAuditLogs(limit = 12) {
    const res = await this.db.query<{
      id: number;
      action: string;
      entity_type: string;
      entity_id: number;
      summary: string;
      actor_name: string | null;
      actor_role: string | null;
      created_at: string;
    }>(
      `SELECT a.id, a.action, a.entity_type, a.entity_id, a.summary,
              u.name AS actor_name, u.role AS actor_role, a.created_at
       FROM audit_logs a
       LEFT JOIN users u ON u.id = a.actor_id
       ORDER BY a.id DESC
       LIMIT $1`,
      [limit]
    );
    return res.rows;
  }
}
