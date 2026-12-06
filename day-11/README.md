# Day 11 — Authentication & Authorization (JWT + RBAC)

Express + PostgreSQL API implementing user registration, login, `bcryptjs` password hashing, JWT authentication, and Role-Based Access Control (`admin`, `manager`, `intern`).

## Key Modules

- `src/config/auth.ts` — Loads `JWT_SECRET`, `JWT_EXPIRES_IN`, and `BCRYPT_ROUNDS` from environment variables
- `src/utils/tokens.ts` — Signs and verifies typed JWT payloads (`sub`, `email`, `name`, `role`)
- `src/middleware/authMiddleware.ts` — `createAuthenticateMiddleware` (`401`) and `authorizeRoles` (`403`)
- `src/routes/authRoutes.ts` — `/api/auth/register`, `/api/auth/login`, `/api/auth/me`, and admin-only `/api/auth/users`
- `src/routes/taskRoutes.ts` — Role-protected task CRUD endpoints
- `AUTH_FLOW_AND_SECURITY.md` — Sequence diagram, RBAC matrix, and security checklist

## Commands

```bash
npm install
npm test
npm run build
npm run dev
```
