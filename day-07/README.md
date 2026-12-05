# Day 07 — Next.js Data Fetching & UI States

Next.js 15 App Router application demonstrating Server and Client Component data fetching, caching/ISR revalidation, dynamic routes, `loading.tsx` skeletons, `error.tsx` recovery boundaries, and `notFound()` handling.

## Key Files

- `src/lib/tasks.ts` — Async task fetchers (`fetchTasksAsync`, `fetchTaskByIdAsync`) with error/delay simulation plus `createTaskRecord`, `updateTaskStatusRecord`, `deleteTaskRecord`
- `src/app/api/tasks/route.ts` & `src/app/api/tasks/[id]/route.ts` — REST route handlers (`GET`, `POST`, `PATCH`, `DELETE`) calling `revalidatePath()` on mutations
- `src/app/page.tsx` — Cached overview (`revalidate = 60`) with `revalidatePath('/')` invalidation
- `src/app/tasks/page.tsx` — Dynamic SSR (`force-dynamic`) with `loading.tsx` and `error.tsx`
- `src/app/tasks/[id]/page.tsx` — Dynamic task details with `notFound()`, `loading.tsx`, `error.tsx`, and interactive `<TaskStatusToggle />`
- `RENDERING_AND_CACHING.md` — Summary of rendering and caching choices per route

## Commands

```bash
npm install
npm run dev
npm run build
npm run typecheck
```
