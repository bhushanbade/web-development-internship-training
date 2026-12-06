import type { Queryable } from '../db/pool.js';
import type { UserRole } from '../utils/tokens.js';

export interface UserRecord {
  id: number;
  name: string;
  email: string;
  password_hash: string;
  role: UserRole;
  created_at: string;
}

export interface PublicUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  created_at: string;
}

export class UserRepository {
  constructor(private readonly db: Queryable) {}

  async findByEmail(email: string): Promise<UserRecord | null> {
    const res = await this.db.query<UserRecord>(
      'SELECT id, name, email, password_hash, role, created_at FROM users WHERE email = $1',
      [email.trim().toLowerCase()]
    );
    return res.rows[0] ?? null;
  }

  async findPublicById(id: number): Promise<PublicUser | null> {
    const res = await this.db.query<PublicUser>(
      'SELECT id, name, email, role, created_at FROM users WHERE id = $1',
      [id]
    );
    return res.rows[0] ?? null;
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
}
