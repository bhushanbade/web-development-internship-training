import type { NextFunction, Request, Response } from 'express';
import { HttpError } from '../utils/httpError.js';
import { verifyAccessToken, type AuthTokenPayload, type UserRole } from '../utils/tokens.js';

declare global {
  namespace Express {
    interface Request {
      user?: AuthTokenPayload;
    }
  }
}

/**
 * Verifies the Bearer JWT on incoming requests and attaches req.user.
 */
export function createAuthenticateMiddleware(jwtSecret: string) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      next(new HttpError('Authentication required. Provide a Bearer token.', 401));
      return;
    }

    const token = authHeader.slice('Bearer '.length).trim();
    if (!token) {
      next(new HttpError('Authentication token is missing.', 401));
      return;
    }

    try {
      req.user = verifyAccessToken(token, jwtSecret);
      next();
    } catch {
      next(new HttpError('Invalid or expired authentication token.', 401));
    }
  };
}

/**
 * Restricts route access to users whose role is included in allowedRoles.
 */
export function authorizeRoles(...allowedRoles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new HttpError('Authentication required.', 401));
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      next(
        new HttpError(
          `Forbidden: role '${req.user.role}' cannot access this resource.`,
          403
        )
      );
      return;
    }

    next();
  };
}
