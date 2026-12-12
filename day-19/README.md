# Day 19 — Hardening, Documentation & Deployment Basics

Production-hardened Express + PostgreSQL/`pg-mem` service featuring Zod environment/secret validation, `helmet` security headers, structured JSON logging (`X-Request-Id`), fixed-window rate limiting (`429`), pagination, graceful shutdown, and deployment runbooks.

## Key Modules

- `src/config/env.ts` — Startup fail-fast environment schema (`validateEnv`) checking secrets and URLs in production
- `src/middleware/requestLogger.ts` — JSON request logger with correlation IDs and latency tracking
- `src/middleware/rateLimit.ts` — Fixed-window API limiter returning `429 RATE_LIMIT_EXCEEDED`
- `src/app.ts` & `src/server.ts` — `helmet`, strict `cors`, `64kb` body limits, paginated `/api/tasks`, and `SIGTERM`/`SIGINT` shutdown
- `DEPLOYMENT.md` — Production hosting checklist and verification pipeline

## Quality Gates

```bash
npm install
npm run lint
npm test
npm run build
```
