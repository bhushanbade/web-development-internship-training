# Day 15 — Angular Fundamentals

Angular 20 standalone component application demonstrating templates, property/event/two-way data binding, control flow (`@for` / `@empty`), Dependency Injection via `@Injectable({ providedIn: 'root' })`, and reusable components.

## Key Modules

- `src/app/models/task.model.ts` — Strong TypeScript interfaces (`TaskItem`, `TaskStatus`, `TaskPriority`)
- `src/app/services/task.service.ts` — Root-injected service (`TaskService`) using Angular `signal()` and `computed()` metrics
- `src/app/components/summary-stat/summary-stat.component.ts` — Reusable stat card receiving `[label]`, `[value]`, and `[tone]` inputs
- `src/app/components/task-card/task-card.component.*` — Reusable task card emitting `(toggleStatus)` and `(deleteTask)` outputs
- `src/app/app.ts` / `app.html` — Root component injecting `TaskService`, rendering metrics, quick-add form, search/status filters, and task cards
- `src/app/app.spec.ts` & `src/app/services/task.service.spec.ts` — Jasmine/TestBed specs

## Commands

```bash
npm install
npm start
npm run build
npm test
```
