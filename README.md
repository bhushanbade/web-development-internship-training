# PugArch Web Development Training — 20-Day Intern Program

20-day hands-on web development training covering modern frontend (React, TypeScript, Next.js, Angular), backend (Node.js/Express, Laravel), databases (PostgreSQL), and full-stack capstone projects.

---

## 📌 Progress Status

- ✅ **Day 1: React Foundations & Component Thinking** (Completed — Reusable components, props, state, events, and component tree sketch)
- ✅ **Day 2: React Forms and API State** (Completed — Controlled forms, validation, `useEffect`, `AbortController`, and the 4 UI states: Loading, Error, Empty, Success)
- ✅ **Day 3: TypeScript Essentials** (Completed — Converted UI to strict TypeScript, defined domain models, typed props, events, and API response contracts)
- ✅ **Day 4: Reusable UI & Front-End Testing** (Completed — Reusable `Button`, `Input`, and generic `DataTable`, WAI-ARIA accessibility, and Vitest + React Testing Library test suites for form validation and list filtering)
- ⏳ **Day 5: Front-End Checkpoint** (Upcoming — Folder structure, responsive polish, Git hygiene, and mentor review demo)

---

## 🛠️ Project Structure

```text
web_development_training/
├── public/                 # Static assets
├── src/
│   ├── __tests__/          # Vitest + React Testing Library suites
│   │   ├── FormValidation.test.tsx # Form touch-tracking, validation & error state tests
│   │   ├── ListFiltering.test.tsx  # TaskList filtering, async states & App integration tests
│   │   └── ReusableUI.test.tsx     # Button, Input & DataTable accessibility/behavior tests
│   ├── assets/             # Brand logos & graphics
│   ├── components/
│   │   ├── Common/         # Atomic UI primitives (TypeScript .tsx)
│   │   │   ├── Badge.tsx          # Reusable status & priority badge
│   │   │   ├── Button.tsx         # Reusable accessible design-system button
│   │   │   ├── DataTable.tsx      # Generic reusable accessible table
│   │   │   ├── EmptyState.tsx     # Dedicated empty search/data state
│   │   │   ├── ErrorAlert.tsx     # Error state alert with retry trigger
│   │   │   ├── Input.tsx          # Reusable accessible labeled input with clear/error ARIA
│   │   │   ├── Skeleton.tsx       # Shimmer loading skeleton rows
│   │   │   └── Toast.tsx          # Success state auto-dismissing notifications
│   │   ├── Header/         # Reusable Header component & styles (.tsx)
│   │   ├── Modal/          # Accessible NewTaskModal with validation (.tsx)
│   │   ├── Navigation/     # Reusable Sidebar navigation component (.tsx)
│   │   ├── SummaryCard/    # Reusable KPI SummaryCard component (.tsx)
│   │   └── TaskList/       # Searchable list view composed with Input & DataTable (.tsx)
│   ├── services/
│   │   └── api.ts          # Asynchronous typed REST API service
│   ├── test/
│   │   └── setup.ts        # Jest-DOM matchers and Testing Library cleanup
│   ├── types/
│   │   └── index.ts        # Domain models, unions, and API contract interfaces
│   ├── data/
│   │   └── mockData.ts     # Initial typed metrics and navigation structure
│   ├── App.tsx             # Dashboard controller & useEffect orchestrator
│   ├── App.css             # Dashboard layout & theme styling
│   ├── index.css           # Global reset, typography & .sr-only utility
│   ├── vite-env.d.ts       # Vite client and CSS type declarations
│   └── main.tsx            # Application entry point
├── DAY1_COMPONENT_TREE.md  # Official Day 1 Component Tree Sketch
├── tsconfig.json           # Strict TypeScript compiler configuration
├── vitest.config.ts        # Vitest test runner configuration (jsdom)
├── vercel.json             # Vercel deployment configuration
├── package.json
└── vite.config.js
```

---

## 🚀 Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Start the Development Server
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

### 3. Run Tests, Type-Check, Linter & Build
```bash
# Run unit & integration tests (Vitest + React Testing Library)
npm test

# Run TypeScript type-checker without emitting files
npx tsc --noEmit

# Run linter (oxlint)
npm run lint

# Build for production with tsc check
npm run build
```

---

## 📚 End-of-Day Submissions & Architecture

- **Day 1 Component Tree Sketch:** [DAY1_COMPONENT_TREE.md](file:///d:/PugArch/web_development_training/DAY1_COMPONENT_TREE.md) — Visual component hierarchy, props & data flow matrix required by Day 1 curriculum.
- **Day 3 Type Contracts:** [src/types/index.ts](file:///d:/PugArch/web_development_training/src/types/index.ts) — Domain models, literal union types, and API response contracts.
- **Day 4 Test Suites:** [src/__tests__](file:///d:/PugArch/web_development_training/src/__tests__) — Automated tests covering reusable UI primitives, form validation, and list filtering.

---

## 📋 Daily Working Agreement Log

### Day 1 Summary:
- **What works:** Full React component hierarchy built with reusable Header, Navigation Sidebar, Summary Cards, and Task table.
- **What was difficult:** Deciding proper state lifting architecture for search filtering.

### Day 2 Summary:
- **What works:** Searchable list view with debounced query input, multi-criteria filters, `useEffect` with `AbortController` cleanup, and all 4 essential UI states (Loading, Error, Empty, Success).
- **What was difficult:** Ensuring aborted requests do not trigger state updates or log uncaught errors.

### Day 3 Summary:
- **What works:** Full migration to strict TypeScript (`.tsx` and `.ts`), domain models, literal union types, and typed props/events/API responses.
- **What was difficult:** Typing polymorphic icon props and union variants cleanly without `any`.

### Day 4 Summary:
- **What works:**
  - Reusable UI component set: enhanced `Button` (`aria-busy`, native HTML props), new `Input` (`label`, `aria-invalid`, `aria-describedby`, clear button), and generic `DataTable<T>` (`<caption>`, `<th scope="col">`, `aria-busy`, empty/skeleton slots).
  - Accessibility improvements across navigation (`aria-current="page"`, `aria-expanded`), dialogs (`Escape` key handling), task action buttons (`aria-label`, `aria-pressed`), and screen-reader live regions (`aria-live="polite"`).
  - Automated Vitest + React Testing Library suites verifying reusable UI behavior, form touch-tracking & validation rules, server error handling, and list filtering.
- **What was difficult:** Balancing clean reusable abstractions (`Input` and `DataTable<T>`) with strict TypeScript generics and full keyboard/screen-reader accessibility.
- **Next Step (Day 5):**
  - Front-end checkpoint: clean mini-application polish, folder structure review, responsive layout verification, and mentor demo.
