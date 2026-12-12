# Day 17 — Angular Routing, Guards, Accessibility & Unit Tests

Angular 20 multi-route application implementing list/detail navigation (`/tasks`, `/tasks/:id`), `authGuard` UI route guarding (`/admin` -> `/login`), semantic ARIA landmarks and keyboard accessibility, and Router/Guard unit tests.

## Key Modules

- `src/app/app.routes.ts` — Route definitions for `/tasks`, `/tasks/:id`, `/admin`, `/login`, and wildcard redirect
- `src/app/pages/task-list/task-list.page.ts` — Task list linking each item to `/tasks/:id`
- `src/app/pages/task-detail/task-detail.page.ts` — Reads `:id` via `ActivatedRoute.paramMap` (`toSignal`) with accessible not-found fallback
- `src/app/guards/auth.guard.ts` — `CanActivateFn` guard redirecting unauthenticated UI navigation to `/login?returnUrl=...` (explicitly documented as a UI convenience aid, not backend security)
- `src/app/app.html` & `src/styles.css` — Skip link (`#main-content`), `<nav aria-label="Primary Navigation">`, `ariaCurrentWhenActive="page"`, and `:focus-visible` outlines
- Specs (`auth.guard.spec.ts`, `task-detail.page.spec.ts`, `app.spec.ts`) — Verify `UrlTree` redirects, `RouterTestingHarness` route params, and ARIA landmarks

## Commands

```bash
npm install
npm start
npm run build
npm test
```
