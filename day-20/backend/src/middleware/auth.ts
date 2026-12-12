import type { NextFunction, Request, Response } from 'express';
import jwt, { type SignOptions } from 'jsonwebtoken';

export type UserRole = 'admin' | 'manager' | 'intern';

export interface TokenPayload {
  sub: number;
  email: string;
  name: string;
  role: UserRole;
}

declare global {
  namespace Express {
    interface Request {
      user?: TokenPayload;
    }
  }
}

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
    public readonly code: string,
    public readonly details?: Array<{ field: string; message: string }>
  ) {
    super(message);
  }
}

export function signJwt(payload: TokenPayload, secret: string, expiresIn: string): string {
  const opts: SignOptions = { expiresIn: expiresIn as SignOptions['expiresIn'] };
  return jwt.sign(payload, secret, opts);
}

export function createAuthenticate(jwtSecret: string) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) {
      next(new ApiError('Missing Bearer authentication token.', 401, 'UNAUTHORIZED'));
      return;
    }

    try {
      const decoded = jwt.verify(header.slice(7).trim(), jwtSecret);
      if (typeof decoded !== 'object' || decoded === null) {
        throw new Error('Invalid token');
      }
      const sub = Number(decoded.sub);
      const email = String(decoded.email || '');
      const name = String(decoded.name || '');
      const role = decoded.role as UserRole;
      if (!Number.isInteger(sub) || !email || !['admin', 'manager', 'intern'].includes(role)) {
        throw new Error('Invalid claims');
      }
      req.user = { sub, email, name, role };
      next();
    } catch {
      next(new ApiError('Invalid or expired authentication token.', 401, 'UNAUTHORIZED'));
    }
  };
}

export function authorizeRoles(...roles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new ApiError('Authentication required.', 401, 'UNAUTHORIZED'));
      return;
    }
    if (!roles.includes(req.user.role)) {
      next(new ApiError(`Role '${req.user.role}' is not permitted for this action.`, 403, 'FORBIDDEN'));
      return;
    }
    next();
  };
}
