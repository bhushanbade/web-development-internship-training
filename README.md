# PugArch Web Development Internship Training

A hands-on technical training workspace completed as part of the **PugArch Technology Internship Program**.

## Overview

This repository contains the practical work completed across the full **20-Day Web Development Internship Training Plan (Day 1 to Day 20)**, covering React fundamentals, TypeScript, testing, Next.js App Router, Node.js/Express REST APIs, PostgreSQL data modeling, JWT authentication/RBAC, OpenAPI/Zod, Laravel, Angular, full-stack integration, production hardening, and the final full-stack capstone.

## Day-wise Work

| Day | Work |
|-----|------|
| Day 1 | React foundations — dashboard with reusable header, sidebar navigation, and summary cards |
| Day 2 | React forms, validation, `useEffect` cleanup with `AbortController`, and loading/error/empty/success states |
| Day 3 | TypeScript essentials — strict domain models, typed props, events, and API contracts |
| Day 4 | Reusable `Button`, `Input`, `DataTable`, accessibility (WAI-ARIA), and Vitest + React Testing Library tests |
| Day 5 | Front-end checkpoint — `ErrorBoundary`, responsive mobile drawer, interactive notifications, and UI polish |
| Day 6 | Next.js App Router — multi-page app with shared root/nested layouts, `/tasks/[id]` dynamic route, and Server/Client Components |
| Day 7 | Next.js data fetching & UI states — ISR (`revalidate = 60`), `force-dynamic`, `loading.tsx`, `error.tsx`, `notFound()`, and `revalidatePath()` API routes |
| Day 8 | Node.js & Express REST API — layered router/controller/service architecture, centralized error middleware, in-memory CRUD, and Supertest integration tests |
| Day 9 | PostgreSQL & data modeling — normalized schema (`users`, `projects`, `tasks`, `task_comments`), constraints, indexes, Mermaid ER diagram, and parameterized SQL queries |
| Day 10 | Express + PostgreSQL integration — `pg` connection pool, schema migration runner, parameterized repository queries, and `pg-mem` integration tests |
| Day 11 | Authentication & authorization — `bcryptjs` password hashing, JWT tokens, RBAC middleware (`admin`, `manager`, `intern`), auth flow diagram, and security tests |
| Day 12 | API documentation & testing — OpenAPI 3.0 spec (`openapi.yaml`), Swagger UI (`/api-docs`), Zod request validation, paginated queries, and Supertest contract tests |
| Day 13 | Laravel fundamentals — Laravel 11 routes, `TaskController` resource, `RequestTimingMiddleware`, `.env`/config files, migration, and custom Artisan command |
| Day 14 | Laravel Eloquent & validation — `Project`/`User`/`Task` relationships, `StoreTaskRequest`/`UpdateTaskRequest`, API Resources with pagination, factories, seeders, and feature tests |
| Day 15 | Angular fundamentals — standalone components, property/event/two-way bindings, `TaskService` Dependency Injection with signals, `SummaryStatComponent`, and `TaskCardComponent` |
| Day 16 | Angular forms & HTTP — Reactive Forms with custom validators, typed `HttpClient` service, RxJS `map`/`catchError`/`finalize`, `HttpInterceptorFn`, and `HttpTestingController` specs |
| Day 17 | Angular quality & routing — `/tasks`, `/tasks/:id`, `/admin`, `/login` routes, `authGuard` UI guard, semantic ARIA landmarks & skip links, and `RouterTestingHarness` tests |
| Day 18 | Full-stack integration — React + TypeScript client wired via CORS & `.env` to Express + Zod + PostgreSQL/`pg-mem` paginated CRUD backend with client and API tests |
| Day 19 | Hardening, docs & deployment — startup env/secret validation, `helmet` security headers, structured JSON logging (`X-Request-Id`), rate limiting (`429`), and [DEPLOYMENT.md](day-19/DEPLOYMENT.md) |
| Day 20 | Final Capstone — Role-Based **PugArch Task Hub** (`React + TypeScript` + `Express + JWT RBAC` + `PostgreSQL/pg-mem` + `OpenAPI` + audit logs + [CAPSTONE_REVIEW.md](day-20/CAPSTONE_REVIEW.md)) |

## Project — PugArch Task Hub

**PugArch Task Hub** is a task and sprint management system built incrementally across each training day.

### Key Features

- Dashboard with live summary cards and timeframe switcher
- Searchable and filterable task list (status, priority, category)
- Controlled task creation form with touch-tracked validation
- Loading skeletons, error retry alerts, empty state, and toast notifications
- Top-level `ErrorBoundary` for runtime crash recovery
- Reusable accessible `Button`, `Input`, and generic `DataTable` components
- Responsive desktop sidebar and mobile slide-in navigation drawer
- Multi-route Next.js App Router app with server/client data fetching, ISR caching, `loading.tsx`, and `error.tsx`
- Layered Express REST API (`router` -> `controller` -> `service`/`repository`) with centralized error handling
- PostgreSQL relational schema, foreign keys, `CHECK` constraints, indexes, and parameterized SQL queries
- JWT authentication with `bcryptjs` password hashing and role-based access control (`admin`, `manager`, `intern`)
- OpenAPI 3.0 / Swagger UI documentation (`/api-docs`), Zod schema validation, and paginated/sorted queries
- Laravel 11 resource routing, validation controller, timing middleware, migrations, and custom Artisan command (`tasks:summary`)
- Eloquent parent–child relationships, Form Requests, paginated API Resources, factories/seeders, and PHPUnit feature tests
- Angular 20 standalone components, template bindings, Dependency Injection (`TaskService`), and reusable UI cards
- Angular Reactive Forms with custom validators, `HttpClient`, RxJS Observable error handling, and `HttpTestingController` specs
- Angular Router list/detail navigation (`/tasks/:id`), `authGuard`, semantic ARIA landmarks, and `RouterTestingHarness` specs
- Full-stack React + Express + PostgreSQL/`pg-mem` CRUD integration with CORS, `.env` config, and pagination
- Production hardening with startup env validation, `helmet` headers, structured JSON logs, and rate limiting (`429`)
- Role-based full-stack Capstone (**Day 20**) with RBAC matrix (`admin`/`manager`/`intern`), relational joins, audit logging, and OpenAPI docs

## Technologies & Tools

- **Languages:** TypeScript, JavaScript, PHP, SQL, HTML, CSS
- **Frontend:** React 19, Next.js 15 (App Router), Angular 20, Vite, Lucide Icons
- **Backend & Database:** Node.js, Express, Laravel 11, PostgreSQL (`pg`), `pg-mem`, `bcryptjs`, `jsonwebtoken`, `zod`, Swagger UI (`swagger-ui-express`)
- **Testing & Quality:** Vitest, Supertest, React Testing Library, `jsdom`, `oxlint`, TypeScript (`tsc`), PHPUnit, Jasmine/Karma
- **Tools:** Git, GitHub, VS Code, Vercel

## Project Structure

```text
web-development-internship-training/
│
├── day-01/    # React foundations - dashboard with header, nav, summary cards
├── day-02/    # React forms & API state (loading, error, empty, success)
├── day-03/    # TypeScript essentials - strict types, props & API contracts
├── day-04/    # Reusable UI components, accessibility & front-end testing
├── day-05/    # Front-end checkpoint - responsive UI, ErrorBoundary & polish
├── day-06/    # Next.js App Router - shared layouts, dynamic routes & Server/Client Components
├── day-07/    # Next.js data fetching, caching/ISR & loading/error UI states
├── day-08/    # Node.js & Express REST API (layered in-memory CRUD + Supertest)
├── day-09/    # PostgreSQL data modeling (ER diagram, migrations & sample queries)
├── day-10/    # Express + PostgreSQL integration (pg pool & parameterized CRUD)
├── day-11/    # Authentication & RBAC (bcryptjs, JWT, role permissions & security tests)
├── day-12/    # API documentation & testing (OpenAPI/Swagger UI, Zod validation & pagination)
├── day-13/    # Laravel fundamentals (routes, TaskController, middleware, migration & Artisan CLI)
├── day-14/    # Laravel Eloquent & validation (relationships, Form Requests, factories & feature tests)
├── day-15/    # Angular fundamentals (standalone components, bindings & TaskService DI)
├── day-16/    # Angular forms & HTTP (Reactive Forms, HttpClient, RxJS & HTTP testing specs)
├── day-17/    # Angular routing & quality (list/detail routes, authGuard, a11y & Router tests)
├── day-18/    # Full-stack integration (React frontend + Express CORS/Zod/Postgres backend)
├── day-19/    # Production hardening (env validation, helmet, rate limit, structured logs & deploy notes)
├── day-20/    # Final Capstone (Role-based React+TS + Express JWT/RBAC + Postgres/pg-mem + OpenAPI)
├── .gitignore
├── LICENSE
├── README.md
└── vercel.json
```
