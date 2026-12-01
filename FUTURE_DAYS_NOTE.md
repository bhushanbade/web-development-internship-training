# Future Days Roadmap & Notes (Days 5–20)

This project is currently built cleanly up to **Day 4** of the 20-Day Web Development Intern Training Plan.  
Below is the ready-to-use roadmap for **Days 5–20** so each upcoming day can build smoothly on top of the existing code.

---

## ✅ Completed Foundation (Days 1–4)

- **Day 1 — React Foundations:** Reusable `Header`, `Sidebar`, `SummaryCard`, `Badge`, `Button`, and `DAY1_COMPONENT_TREE.md`.
- **Day 2 — Forms & Async State:** Controlled `NewTaskModal` with touch validation, `useEffect` + `AbortController` + debounce in `useTasks`, and the 4 async UI states (`Skeleton`, `ErrorAlert`, `EmptyState`, `Toast`).
- **Day 3 — TypeScript:** Strict TypeScript models and contracts in `src/types/index.ts`, typed `src/services/api.ts`, and `.tsx` components.
- **Day 4 — Reusable UI & Testing:** Reusable accessible `Button`, `Input`, generic `DataTable<T>`, WAI-ARIA attributes, and 16 Vitest + React Testing Library tests in `src/__tests__/`.

---

## 📋 Upcoming Days Note (When Requested Next)

### Week 1 Checkpoint
- **Day 5 — Front-End Checkpoint:**
  - Review folder structure, responsive layout across mobile/tablet/desktop, error/loading states, and Git hygiene for the Week 1 mentor demo.

### Next.js App Router (Days 6–7)
- **Day 6 — Next.js App Router:**
  - Introduce `app/` directory, shared `layout.tsx`, nested routes, dynamic `[id]` task detail route, and Server vs. Client Components.
- **Day 7 — Data Fetching & UI States in Next.js:**
  - Server-side and client-side data fetching, caching/revalidation, `not-found.tsx`, and `error.tsx` boundaries.

### Node.js, Express & PostgreSQL (Days 8–12)
- **Day 8 — Node.js & Express REST APIs:**
  - Build Express CRUD endpoints (`/api/tasks`) with router/controller/service separation and centralized error middleware using in-memory data first.
  - *Integration note:* `src/services/api.ts` already mirrors REST methods (`fetchTasks`, `createTask`, `updateTaskStatus`, `deleteTask`), making swap-in effortless.
- **Day 9 — PostgreSQL & Data Modeling:**
  - Design relational tables (`users`, `tasks`), primary/foreign keys, constraints, indexes, joins, and parameterized SQL queries.
- **Day 10 — Connect Express to PostgreSQL:**
  - Wire `pg` connection pool, `.env` variables, SQL migrations, input validation, and Supertest API tests.
- **Day 11 — Authentication & Authorization:**
  - Password hashing, token/session flow, role-based access control, and protected routes following OWASP basics.
- **Day 12 — API Documentation & Testing:**
  - OpenAPI/Swagger endpoint contracts, pagination, and automated tests for invalid inputs and 404s.

### Laravel & Angular (Days 13–17)
- **Day 13 — Laravel Fundamentals:**
  - Routes, controllers, middleware, `.env` config, Artisan migrations, and list/create/update validation.
- **Day 14 — Laravel Eloquent & Validation:**
  - Parent-child Eloquent relationships, Form Requests, pagination, factories, seeders, and feature tests.
- **Day 15 — Angular Fundamentals:**
  - Angular CLI feature page with reusable component and injected service.
- **Day 16 — Angular Forms & HTTP:**
  - Reactive forms with validators, typed `HttpClient`, and RxJS observables with loading/error feedback.
- **Day 17 — Angular Quality & Routing:**
  - List/detail routes, navigation guards, unit testing, and accessibility.

### Full-Stack Integration & Final Demo (Days 18–20)
- **Day 18 — Full-Stack Integration:**
  - Connect frontend client to live API + PostgreSQL database with CORS and consistent error/pagination contracts.
- **Day 19 — Hardening, Docs & Deployment:**
  - Clean checkout test, environment secrets check, build/lint/test verification, and deployment notes.
- **Day 20 — Final Demo & Technical Review:**
  - Live end-to-end CRUD walkthrough, data model/API contract explanation, known limitations, and reflection.
