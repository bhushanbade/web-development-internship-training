import bcrypt from 'bcryptjs';
import { Router, type RequestHandler } from 'express';
import type { AuthConfig } from '../config/auth.js';
import { authorizeRoles } from '../middleware/authMiddleware.js';
import { UserRepository } from '../repositories/userRepository.js';
import { HttpError } from '../utils/httpError.js';
import { signAccessToken, type UserRole } from '../utils/tokens.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const VALID_ROLES: UserRole[] = ['admin', 'manager', 'intern'];

export function createAuthRouter(
  userRepo: UserRepository,
  config: AuthConfig,
  authenticate: RequestHandler
) {
  const router = Router();

  // Public self-registration always assigns lowest privilege ('intern') to prevent role escalation.
  router.post('/register', async (req, res, next) => {
    try {
      const { name, email, password } = req.body ?? {};
      if (typeof name !== 'string' || name.trim().length < 2) {
        throw new HttpError('Name must be at least 2 characters.', 400);
      }
      if (typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
        throw new HttpError('A valid email address is required.', 400);
      }
      if (typeof password !== 'string' || password.length < 8) {
        throw new HttpError('Password must be at least 8 characters.', 400);
      }

      const existing = await userRepo.findByEmail(email);
      if (existing) {
        throw new HttpError('An account with this email already exists.', 409);
      }

      const passwordHash = await bcrypt.hash(password, config.bcryptRounds);
      const user = await userRepo.createUser({
        name,
        email,
        passwordHash,
        role: 'intern'
      });

      const token = signAccessToken(
        { sub: user.id, email: user.email, name: user.name, role: user.role },
        config.jwtSecret,
        config.jwtExpiresIn
      );

      res.status(201).json({ data: { user, token } });
    } catch (err) {
      next(err);
    }
  });

  router.post('/login', async (req, res, next) => {
    try {
      const { email, password } = req.body ?? {};
      if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
        throw new HttpError('Email and password are required.', 400);
      }

      const user = await userRepo.findByEmail(email);
      if (!user) {
        throw new HttpError('Invalid email or password.', 401);
      }

      const isMatch = await bcrypt.compare(password, user.password_hash);
      if (!isMatch) {
        throw new HttpError('Invalid email or password.', 401);
      }

      const publicUser = {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        created_at: user.created_at
      };

      const token = signAccessToken(
        { sub: user.id, email: user.email, name: user.name, role: user.role },
        config.jwtSecret,
        config.jwtExpiresIn
      );

      res.json({ data: { user: publicUser, token } });
    } catch (err) {
      next(err);
    }
  });

  router.get('/me', authenticate, async (req, res, next) => {
    try {
      const user = await userRepo.findPublicById(req.user!.sub);
      if (!user) {
        throw new HttpError('Authenticated user account not found.', 401);
      }
      res.json({ data: user });
    } catch (err) {
      next(err);
    }
  });

  // Admin-only endpoint for provisioning elevated roles (manager / admin).
  router.post('/users', authenticate, authorizeRoles('admin'), async (req, res, next) => {
    try {
      const { name, email, password, role } = req.body ?? {};
      if (typeof name !== 'string' || name.trim().length < 2) {
        throw new HttpError('Name must be at least 2 characters.', 400);
      }
      if (typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
        throw new HttpError('A valid email address is required.', 400);
      }
      if (typeof password !== 'string' || password.length < 8) {
        throw new HttpError('Password must be at least 8 characters.', 400);
      }
      if (!VALID_ROLES.includes(role)) {
        throw new HttpError('Role must be admin, manager, or intern.', 400);
      }

      const existing = await userRepo.findByEmail(email);
      if (existing) {
        throw new HttpError('An account with this email already exists.', 409);
      }

      const passwordHash = await bcrypt.hash(password, config.bcryptRounds);
      const user = await userRepo.createUser({ name, email, passwordHash, role });
      res.status(201).json({ data: user });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
