# Day 20 — Final Capstone: PugArch Task Hub (Full-Stack RBAC System)

Full-stack role-based task and team management system combining **React + TypeScript** (`frontend/`), **Express 5 + Zod + JWT RBAC + OpenAPI** (`backend/`), and **PostgreSQL persistence** (`pg.Pool` with automatic embedded `pg-mem` demo mode when `DATABASE_URL` is omitted).

## Role Permissions Matrix

| Role | View Tasks / Summary | Create Task | Toggle / Update Status | Delete Task | View Audit Logs |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **`admin`** | Yes | Yes | Yes | Yes | Yes |
| **`manager`** | Yes | Yes | Yes | No (`403`) | Yes |
| **`intern`** | Yes | No (`403`) | Yes | No (`403`) | No (`403`) |

## Demo Accounts (Pre-Seeded on First Run)

- **Admin:** `admin@pugarch.dev` / `AdminPass1!`
- **Manager:** `manager@pugarch.dev` / `ManagerPass1!`
- **Intern:** `intern@pugarch.dev` / `InternPass1!`

## Setup & Verification

### 1. Start Backend (`day-20/backend`)

```bash
cd day-20/backend
cp .env.example .env
npm install
npm run lint
npm test
npm run build
npm run dev
```

Swagger UI runs at `http://localhost:4020/api-docs`.

### 2. Start Frontend (`day-20/frontend`)

```bash
cd day-20/frontend
cp .env.example .env
npm install
npm test
npm run build
npm run dev
```

Open `http://localhost:5173` and use the quick demo login buttons or register a new `intern` account.

See [CAPSTONE_REVIEW.md](./CAPSTONE_REVIEW.md) for the data model ER diagram, API contract overview, live walkthrough script, known limitations, and 20-day reflection.
