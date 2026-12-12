# Day 20 — Final Capstone Review & Architecture Walkthrough

## 1. Live Demo Walkthrough Script (5 Minutes)

1. **Architecture & Persistence (`0:00–1:00`):** Show `day-20/backend/src/db/database.ts` creating 4 relational tables (`users`, `projects`, `tasks`, `audit_logs`) with foreign keys and composite indexes via `pg.Pool` (or embedded `pg-mem`).
2. **Auth & RBAC Enforcement (`1:00–2:30`):** Sign in as `Intern Demo` (`intern@pugarch.dev`). Point out that create/delete controls are hidden in the UI, and verify the backend also blocks `POST /api/tasks` and `DELETE /api/tasks/:id` with `403 FORBIDDEN`.
3. **Manager & Admin Workflow (`2:30–4:00`):** Switch to `Manager Demo`, create a task linked to a project and assignee, watch live SQL `COUNT(*) FILTER` summary cards update, and inspect Swagger UI at `/api-docs`. Switch to `Admin Demo` to delete a task and show `DELETE_TASK` recorded in **Recent Audit Activity**.
4. **Automated Tests (`4:00–5:00`):** Run `npm run lint`, `npm test`, and `npm run build` in `backend/` and `frontend/`.

## 2. Relational Data Model

```mermaid
erDiagram
    USERS ||--o{ TASKS : "assigned_to"
    PROJECTS ||--o{ TASKS : "owns"
    USERS ||--o{ AUDIT_LOGS : "performs"

    USERS {
        serial id PK
        varchar name
        varchar email UK
        text password_hash
        varchar role
    }
    PROJECTS {
        serial id PK
        varchar name
        text description
        varchar status
    }
    TASKS {
        serial id PK
        int project_id FK
        int assignee_id FK
        varchar title
        varchar status
        varchar priority
        varchar due_date
    }
    AUDIT_LOGS {
        serial id PK
        int actor_id FK
        varchar action
        varchar entity_type
        int entity_id
        text summary
    }
```

## 3. API Contract Overview (`backend/openapi.yaml`)

- `POST /api/auth/register` -> `201 Created { data: { user, token } }` (always assigns `intern` role)
- `POST /api/auth/login` -> `200 OK { data: { user, token } }`
- `GET /api/auth/me` -> `200 OK { data: user }`
- `GET /api/projects` -> `200 OK { data: projects[] }` with live `task_count`
- `GET /api/tasks?page=&limit=&status=&priority=&projectId=&search=` -> `200 OK { data, meta, summary }`
- `POST /api/tasks` (`admin`, `manager`) -> `201 Created` | `400 VALIDATION_ERROR` | `403 FORBIDDEN`
- `PATCH /api/tasks/:id` (`admin`, `manager`, `intern`) -> `200 OK`
- `DELETE /api/tasks/:id` (`admin`) -> `204 No Content`
- `GET /api/audit-logs` (`admin`, `manager`) -> `200 OK { data: auditLogs[] }`

## 4. Known Issues & Realistic Next Steps

- **Token storage in memory:** The React client stores the JWT in component state (`useState`) for safety against `localStorage` XSS, which clears login state on browser refresh; switching to `HttpOnly` refresh cookies is the recommended next step.
- **Role-scoped edits:** Currently any authenticated user can toggle task status (`PATCH /api/tasks/:id`); restricting interns to updating only tasks assigned to their own `assignee_id` would tighten permissions further.
- **Database migrations CLI:** Moving embedded `CREATE TABLE IF NOT EXISTS` scripts into versioned migration files (`node-pg-migrate` / Drizzle / Prisma) prepares the schema for multi-environment rollouts.

## 5. 20-Day Engineering Reflection

Across Days 1–20, the project evolved from static React UI state (`day-01`), async `AbortController` data flows (`day-02`), strict TypeScript contracts (`day-03`–`05`), and Next.js App Router rendering strategies (`day-06`–`07`) into layered Node/Express APIs (`day-08`), relational PostgreSQL modeling (`day-09`–`10`), JWT RBAC (`day-11`), OpenAPI + Zod (`day-12`), Laravel MVC & Eloquent (`day-13`–`14`), Angular DI/Forms/Routing (`day-15`–`17`), and production-hardened full-stack integration (`day-18`–`20`).
