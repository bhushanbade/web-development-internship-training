# PugArch Task Hub — Intern Training Workspace (Days 1–6)

A clean, responsive, and accessible task management workspace built step-by-step for the **20-Day Web Development Intern Training Plan** (currently completed up to **Day 6: Next.js App Router**).

---

## 📌 Completed Progress (Days 1–6)

- ✅ **Day 1:** React foundations — reusable `Header`, `Sidebar`, `SummaryCard`, `Badge`, and `Button` ([DAY1_COMPONENT_TREE.md](./DAY1_COMPONENT_TREE.md))
- ✅ **Day 2:** Controlled forms with touch validation, `useEffect` + `AbortController` search cleanup, and loading / error / empty / success states
- ✅ **Day 3:** Strict TypeScript types, interfaces, and API contracts ([src/types/index.ts](./src/types/index.ts))
- ✅ **Day 4:** Reusable `Button`, `Input`, and generic `DataTable<T>`, WAI-ARIA accessibility, and Vitest + React Testing Library tests ([src/__tests__](./src/__tests__))
- ✅ **Day 5:** Front-end checkpoint — folder cleanup, `ErrorBoundary`, responsive mobile drawer & header notifications, interactive component tree view, and design decisions
- ✅ **Day 6:** Next.js App Router multi-page application inside [`nextjs-app/`](./nextjs-app) with shared root layout, nested `/tasks` layout, dynamic `/tasks/[id]` route, and Server vs. Client Components
- ⏳ **Days 7–20:** Upcoming modules (Next.js Data Fetching & Caching, Node/Express + PostgreSQL, Auth & OpenAPI, Laravel, Angular, and Final Capstone)

---

## 🗂️ Workspace Applications

1. **Root Vite + React + TypeScript Dashboard (Days 1–5):** `./src`
2. **Next.js App Router Multi-Page App (Day 6):** [`./nextjs-app`](./nextjs-app)
   - `/` (`app/page.tsx`) — Server Component Dashboard Overview
   - `/tasks` (`app/tasks/page.tsx`) — Nested layout (`app/tasks/layout.tsx`) + `TaskExplorer` Client Component
   - `/tasks/[id]` (`app/tasks/[id]/page.tsx`) — Dynamic route segment with `generateMetadata`, `generateStaticParams`, `notFound()`, and `TaskStatusToggle` Client Island
   - `/team` (`app/team/page.tsx`) — Server Component Team Directory
   - `/progress` (`app/progress/page.tsx`) — Server Component Progress Overview

---

## 🧠 Key Design Decisions

1. **Custom Hook Encapsulation (`useTasks`):** Debounced fetching (`280ms`), `AbortController` cancellation, filters, and CRUD mutators live in [src/hooks/useTasks.ts](./src/hooks/useTasks.ts), keeping [src/App.tsx](./src/App.tsx) concise.
2. **Reusable Accessible Primitives (`Common/`):** `Button`, `Input`, `DataTable<T>`, `Badge`, `Skeleton`, `ErrorAlert`, `EmptyState`, `Toast`, and `ErrorBoundary` share WAI-ARIA patterns (`aria-invalid`, `aria-describedby`, `aria-busy`, `<th scope="col">`, `aria-live="polite"`).
3. **Server-First Next.js App Router (`nextjs-app/`):** Layouts and data-reading pages stay Server Components by default; only interactive parts (`AppShell` `usePathname`, `TaskExplorer` search/filter, `TaskStatusToggle`) use `'use client'`.

---

## 🚀 How to Run & Test

### Root Vite + React App (Days 1–5)
```powershell
npm install
npm run dev     # Starts at http://localhost:5173
npm test        # Runs Vitest + React Testing Library suite
npm run lint    # Runs oxlint
npm run build   # Runs tsc --noEmit && vite build
```

### Next.js App Router App (Day 6)
```powershell
cd nextjs-app
npm install
npm run dev       # Starts at http://localhost:3000
npm run typecheck # Runs tsc --noEmit
npm run build     # Builds Next.js App Router routes
```
