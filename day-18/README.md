# Day 18 — Full-Stack Integration (React + Express + PostgreSQL)

Full-stack integration project connecting a React 19 + TypeScript frontend (`frontend/`) to an Express 5 REST backend (`backend/`) with CORS, Zod validation, pagination metadata, consistent JSON error contracts, and PostgreSQL (`pg.Pool`) with embedded `pg-mem` fallback for instant local startup.

## Architecture Flow

```text
React Frontend (localhost:5173)
  ── fetch(VITE_API_BASE_URL/api/tasks) ──▶ Express + CORS (localhost:4018)
  ── Zod Validation + Repository SQL ─────▶ PostgreSQL / pg-mem
```

## Local Setup (2 Terminals)

### Terminal 1 — Backend (`day-18/backend`)

```bash
cd day-18/backend
cp .env.example .env
npm install
npm test
npm run dev
```

*(Uses embedded `pg-mem` when `DATABASE_URL` is blank, or connects to real PostgreSQL when `DATABASE_URL` is set.)*

### Terminal 2 — Frontend (`day-18/frontend`)

```bash
cd day-18/frontend
cp .env.example .env
npm install
npm test
npm run dev
```
