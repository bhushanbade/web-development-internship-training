# PugArch Task Hub — Intern Training App (Days 1–4)

A clean, simple, and accessible task dashboard built step-by-step for the **20-Day Web Development Intern Training Plan** (currently completed up to **Day 4**).

---

## ✨ What It Does

- **Dashboard & Summary Cards:** View total tasks, completed tasks, in-progress work, and team availability across Today, This Week, or This Month.
- **Live Search & Filters:** Search tasks by title, owner, or description, and filter by status, priority, or category.
- **Add, Complete & Remove Tasks:** Create new tasks in an accessible popup form with instant error hints, toggle completion with one click, or delete tasks.
- **All 4 Loading & Feedback States:** Shows skeleton placeholders while loading, a retry banner if loading fails, a helpful reset view when nothing matches, and toast alerts when tasks change.
- **Built-In Demo Toggles:** Use **Slow Loading (1.5s)** and **Simulate API Error** at the bottom of the task table to test loading and error screens anytime.

---

## 📌 Completed Progress (Up to Day 4)

- ✅ **Day 1:** React basics — reusable `Header`, `Sidebar`, `SummaryCard`, `Badge`, and `Button` ([DAY1_COMPONENT_TREE.md](file:///d:/PugArch/web_development_training/DAY1_COMPONENT_TREE.md))
- ✅ **Day 2:** Controlled forms with validation, `useEffect` + `AbortController` search cleanup, and loading / error / empty / success states
- ✅ **Day 3:** Strict TypeScript types, interfaces, and API contracts ([src/types/index.ts](file:///d:/PugArch/web_development_training/src/types/index.ts))
- ✅ **Day 4:** Reusable `Button`, `Input`, and generic `DataTable<T>`, WAI-ARIA accessibility, and Vitest + React Testing Library tests ([src/__tests__](file:///d:/PugArch/web_development_training/src/__tests__))
- 📝 **Days 5–20:** Documented in [FUTURE_DAYS_NOTE.md](file:///d:/PugArch/web_development_training/FUTURE_DAYS_NOTE.md) for upcoming days.

---

## 🛠️ Simple Folder Structure

```text
src/
├── __tests__/              # Automated tests (UI, form validation, list filtering)
├── components/
│   ├── Common/             # Reusable building blocks (Button, Input, DataTable, Badge, etc.)
│   ├── Header/             # Top bar with search, New Task button, and user profile
│   ├── Modal/              # NewTaskModal popup form with field validation
│   ├── Navigation/         # Collapsible left sidebar menu
│   ├── SummaryCard/        # Top KPI summary cards
│   ├── TaskList/           # Search bar, filters, task table, and demo toggles
│   └── Views/              # Simple pages for Team, Progress, and Settings
├── data/mockData.ts        # Starting tasks, stats, and menu items
├── hooks/useTasks.ts       # Clean custom hook handling task fetching, filters & actions
├── services/api.ts         # Simulated REST API with AbortController support
├── test/setup.ts           # Testing Library setup
├── types/index.ts          # Shared TypeScript types
├── App.tsx                 # Main layout connecting Sidebar, Header, and current page
└── main.tsx                # App entry point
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

# 4. Run linter
npm run lint

# 5. Type-check and build for production
npm run build
```
