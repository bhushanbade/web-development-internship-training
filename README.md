# PugArch Task Hub — Intern Training App (Days 1–5)

A clean, responsive, and accessible task management dashboard built step-by-step for the **20-Day Web Development Intern Training Plan** (Week 1 Front-End Checkpoint complete: **Days 1–5**).

---

## ✨ What It Does

- **Dashboard & Summary Cards:** View total tasks, completed tasks, in-progress work, and team availability across Today, This Week, or This Month.
- **Live Search & Filters:** Search tasks by title, owner, or description, and filter by status, priority, or category.
- **Add, Complete & Remove Tasks:** Create new tasks in an accessible popup form with instant touch-tracked validation, toggle completion with one click, or delete tasks.
- **Interactive Notifications & Mobile Drawer:** Click the header notification bell to view active task reminders, and browse cleanly on mobile with a slide-in navigation drawer.
- **Resilient Error & Loading States:** Shows skeleton placeholders while loading, a retry banner if API loading fails, a reset view when nothing matches, toast alerts on updates, and a top-level `ErrorBoundary` for unexpected render errors.
- **Built-In Demo Toggles:** Use **Slow Loading (1.5s)** and **Simulate API Error** below the task table to test loading and error screens anytime.

---

## 📌 Completed Progress (Week 1 Front-End Checkpoint: Days 1–5)

- ✅ **Day 1:** React foundations — reusable `Header`, `Sidebar`, `SummaryCard`, `Badge`, and `Button` ([DAY1_COMPONENT_TREE.md](./DAY1_COMPONENT_TREE.md))
- ✅ **Day 2:** Controlled forms with touch validation, `useEffect` + `AbortController` search cleanup, and loading / error / empty / success states
- ✅ **Day 3:** Strict TypeScript types, interfaces, and API contracts ([src/types/index.ts](./src/types/index.ts))
- ✅ **Day 4:** Reusable `Button`, `Input`, and generic `DataTable<T>`, WAI-ARIA accessibility, and Vitest + React Testing Library tests ([src/__tests__](./src/__tests__))
- ✅ **Day 5:** Front-end checkpoint — folder cleanup, `ErrorBoundary`, responsive mobile drawer & header notifications, interactive component tree view, and design decisions documentation
- ⏳ **Days 6–20:** Upcoming modules (Next.js App Router, Node/Express + PostgreSQL, Auth & OpenAPI, Laravel, Angular, and Final Capstone)

---

## 🧠 Key Design Decisions (Day 5 Checkpoint)

1. **Custom Hook Encapsulation (`useTasks`):** All debounced API fetching (`280ms`), `AbortController` race-condition cancellation, filter state, and CRUD mutators live in [src/hooks/useTasks.ts](./src/hooks/useTasks.ts), keeping [src/App.tsx](./src/App.tsx) concise and easy to follow.
2. **Reusable Accessible Primitives (`Common/`):** `Button`, `Input`, `DataTable<T>`, `Badge`, `Skeleton`, `ErrorAlert`, `EmptyState`, `Toast`, and `ErrorBoundary` isolate shared UI rules and WAI-ARIA attributes (`aria-invalid`, `aria-describedby`, `aria-busy`, `<th scope="col">`, `aria-live="polite"`) in one place.
3. **Resilient Layered Error Handling:** Network failures render an actionable inline `ErrorAlert` with retry, form rejections surface in the modal banner, and unexpected runtime render exceptions are caught by `ErrorBoundary`.
4. **Mobile-First Responsive Layout:** Breakpoints at `1024px`, `768px`, and `640px` convert the desktop sidebar into a slide-in drawer with backdrop overlay and adapt header search, tables, and toast notifications for small screens.

---

## 🛠️ Project Structure

```text
public/
└── favicon.svg             # App icon
src/
├── __tests__/              # Automated Vitest + React Testing Library suites
│   ├── CheckpointUI.test.tsx   # ErrorBoundary, Header popover & mobile Sidebar tests
│   ├── FormValidation.test.tsx # Form touch-tracking, validation & error state tests
│   ├── ListFiltering.test.tsx  # TaskList filtering, async states & App integration tests
│   └── ReusableUI.test.tsx     # Button, Input, DataTable & SettingsView tree tests
├── components/
│   ├── Common/             # Reusable building blocks (Button, Input, DataTable, ErrorBoundary, etc.)
│   ├── Header/             # Responsive top bar with search, notifications, and profile
│   ├── Modal/              # NewTaskModal popup form with field validation
│   ├── Navigation/         # Collapsible desktop sidebar + mobile slide-in drawer
│   ├── SummaryCard/        # Top KPI summary cards
│   ├── TaskList/           # Search bar, filters, task table, and demo toggles
│   └── Views/              # Page views for Team, Progress, and Settings (with Component Tree)
├── data/mockData.ts        # Starting tasks, stats, and menu items
├── hooks/useTasks.ts       # Custom hook handling task fetching, filters & actions
├── services/api.ts         # Simulated REST API with AbortController support
├── test/setup.ts           # Testing Library setup
├── types/index.ts          # Shared TypeScript types
├── App.tsx                 # Main layout connecting Sidebar, Header, and current view
├── main.tsx                # App entry point wrapped in StrictMode + ErrorBoundary
└── vite-env.d.ts           # Vite client and CSS declarations
```

---

## 🚀 How to Run & Test

```powershell
# 1. Install packages
npm install

# 2. Start the app at http://localhost:5173
npm run dev

# 3. Run automated tests (Vitest + React Testing Library)
npm test

# 4. Run linter (oxlint)
npm run lint

# 5. Type-check and build for production
npm run build
```
