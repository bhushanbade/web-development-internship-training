# PugArch Web Development Internship Training

A hands-on technical training workspace completed as part of the **PugArch Technology Internship Program**.

## Overview

This repository contains the practical work completed from **Day 1 to Day 6**, covering React fundamentals, controlled forms, asynchronous API state, TypeScript, reusable accessible UI components, automated front-end testing, responsive UI polish, and Next.js App Router.

## Day-wise Work

| Day | Work |
|-----|------|
| Day 1 | React foundations — dashboard with reusable header, sidebar navigation, and summary cards |
| Day 2 | React forms, validation, `useEffect` cleanup with `AbortController`, and loading/error/empty/success states |
| Day 3 | TypeScript essentials — strict domain models, typed props, events, and API contracts |
| Day 4 | Reusable `Button`, `Input`, `DataTable`, accessibility (WAI-ARIA), and Vitest + React Testing Library tests |
| Day 5 | Front-end checkpoint — `ErrorBoundary`, responsive mobile drawer, interactive notifications, and UI polish |
| Day 6 | Next.js App Router — multi-page app with shared root/nested layouts, `/tasks/[id]` dynamic route, and Server/Client Components |

## Project — PugArch Task Hub

**PugArch Task Hub** is a task and sprint management dashboard built incrementally across each training day.

### Key Features

- Dashboard with live summary cards and timeframe switcher
- Searchable and filterable task list (status, priority, category)
- Controlled task creation form with touch-tracked validation
- Loading skeletons, error retry alerts, empty state, and toast notifications
- Top-level `ErrorBoundary` for runtime crash recovery
- Reusable accessible `Button`, `Input`, and generic `DataTable` components
- Responsive desktop sidebar and mobile slide-in navigation drawer
- Multi-route Next.js App Router version (`/`, `/tasks`, `/tasks/[id]`, `/team`, `/progress`)
- Automated unit and integration tests with Vitest and React Testing Library

## Technologies & Tools

- **Languages:** TypeScript, JavaScript, HTML, CSS
- **Frontend:** React 19, Next.js 15 (App Router), Vite, Lucide Icons
- **Testing & Quality:** Vitest, React Testing Library, `jsdom`, `oxlint`, TypeScript (`tsc`)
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
├── .gitignore
├── LICENSE
├── README.md
└── vercel.json
```

## How to Run

### React + TypeScript Dashboard (Days 1–5)
```bash
cd day-05
npm install
npm run dev     # http://localhost:5173
npm test        # Run automated tests
npm run build   # Type-check and production build
```

### Next.js App Router App (Day 6)
```bash
cd day-06
npm install
npm run dev       # http://localhost:3000
npm run typecheck # TypeScript check
npm run build     # Production build
```
