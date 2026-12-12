# Day 19 — Deployment Checklist & Production Notes

## 1. Deployment Architecture

| Layer | Recommended Host | Environment Variables Required |
| :--- | :--- | :--- |
| **Frontend (React/Vite or Next.js)** | Vercel / Netlify | `VITE_API_BASE_URL=https://api.yourdomain.com` |
| **Backend API (`day-19`)** | Render / Railway / Fly.io | `NODE_ENV=production`, `PORT`, `DATABASE_URL`, `JWT_SECRET`, `CORS_ORIGIN`, `RATE_LIMIT_MAX`, `LOG_LEVEL=info` |
| **Database** | Managed PostgreSQL (Neon / Supabase / RDS) | Auto-provisioned `DATABASE_URL` with TLS enabled |

## 2. Pre-Deployment Verification Steps

Run all three quality gates before promoting to production:

```bash
npm run lint     # Static checks via oxlint
npm test         # Vitest + Supertest security, logging, rate-limit, and CRUD tests
npm run build    # Strict TypeScript compilation check
```

## 3. Production Hardening Controls Included

1. **Startup Fail-Fast Env Validation (`src/config/env.ts`):** Rejects weak/default `JWT_SECRET` or missing `DATABASE_URL` when `NODE_ENV=production`.
2. **Security Headers (`helmet`) & Strict CORS (`CORS_ORIGIN`):** Removes `X-Powered-By`, enforces `X-Content-Type-Options: nosniff`, and restricts browser origins.
3. **Abuse & Payload Protection (`express.json({ limit: '64kb' })` + `rateLimit.ts`):** Bounds request body sizes and enforces `429 RATE_LIMIT_EXCEEDED` with `Retry-After`.
4. **Structured Observability (`requestLogger.ts`):** Emits single-line JSON logs with `X-Request-Id`, status codes, and latency (`durationMs`), omitting sensitive credentials.
5. **Graceful Shutdown (`src/server.ts`):** Handles `SIGTERM`/`SIGINT` to finish in-flight HTTP responses and close `pg.Pool` connections cleanly.
