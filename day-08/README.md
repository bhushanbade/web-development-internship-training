# Day 08 — Node.js & Express REST API

Layered REST API implementing task CRUD endpoints using Express, TypeScript, router/controller/service separation, and centralized error handling over an in-memory store.

## Architecture

- `src/routes/taskRoutes.ts` — Route definitions (`GET /`, `GET /:id`, `POST /`, `PATCH /:id`, `DELETE /:id`)
- `src/controllers/taskController.ts` — HTTP request parsing and status code responses
- `src/services/taskService.ts` — In-memory store and business validation logic
- `src/middleware/errorHandler.ts` — Custom `ApiError` class and centralized Express error middleware
- `requests.http` — Sample HTTP requests for manual testing

## Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/health` | Service health check |
| `GET` | `/api/tasks` | List tasks (optional `?status=` / `?priority=` filters) |
| `GET` | `/api/tasks/:id` | Get a single task by ID |
| `POST` | `/api/tasks` | Create a new task |
| `PATCH` | `/api/tasks/:id` | Update task fields |
| `DELETE` | `/api/tasks/:id` | Delete a task |

## Commands

```bash
npm install
npm run dev
npm test
npm run build
```
