# Day 7: Rendering & Caching Choices

| Route | Rendering Strategy | Why |
| :--- | :--- | :--- |
| `/` (`app/page.tsx`) | **Server Component + ISR (`revalidate = 60`)** | Fast cached HTML for summary metrics, invalidated on demand via `revalidatePath('/')` when `POST`/`PATCH`/`DELETE /api/tasks` runs. |
| `/tasks` (`app/tasks/page.tsx`) | **Dynamic SSR (`force-dynamic`) + Client Fetching (`TaskExplorer`)** | Server renders fresh initial task data on every request, while the Client Component supports debounced search, status filtering, error simulation, and quick creation via `/api/tasks`. |
| `/tasks/[id]` (`app/tasks/[id]/page.tsx`) | **Dynamic SSR + `notFound()` + `error.tsx`** | Fetches task details by dynamic route parameter, triggers `not-found.tsx` for missing IDs, triggers `error.tsx` on `?simulateError=1`, and embeds `<TaskStatusToggle />` calling `router.refresh()`. |
| `/team` (`app/team/page.tsx`) | **Static Server Component** | Team roster changes infrequently and ships zero client JavaScript for rendering. |
