# Day 12 — API Documentation, Zod Validation & Pagination

Express REST API featuring an OpenAPI 3.0.3 contract (`openapi.yaml`), interactive Swagger UI (`/api-docs`), schema-based request validation with `zod`, paginated/sorted task queries, and automated contract tests covering valid flows, invalid input errors, and missing resources.

## Key Features

- **OpenAPI 3.0 & Swagger UI**: Interactive docs at `GET /api-docs` and raw specification JSON at `GET /openapi.json` backed by `openapi.yaml`.
- **Zod Request Validation (`src/middleware/validate.ts`, `src/schemas/taskSchemas.ts`)**: Validates route params, query strings, and JSON request bodies, returning consistent `400 VALIDATION_ERROR` contracts with field-level details.
- **Pagination, Filtering & Safe Sorting (`src/repositories/taskRepository.ts`)**: Supports `?page=1&limit=10&status=...&priority=...&search=...&sortBy=...&sortOrder=asc|desc` with `meta` (`total`, `totalPages`, `hasNextPage`, `hasPrevPage`) and whitelisted `ORDER BY` columns.
- **Automated Contract Tests (`tests/tasks.contract.test.ts`)**: Tests Swagger/OpenAPI endpoints, pagination boundaries, invalid inputs (`400`), malformed JSON (`400`), and missing resources (`404`).

## Commands

```bash
npm install
npm test
npm run build
npm run dev
```
