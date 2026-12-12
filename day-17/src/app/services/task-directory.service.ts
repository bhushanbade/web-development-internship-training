import { Injectable, signal } from '@angular/core';
import type { TaskItem, TaskStatus } from '../models/task.model';

const INITIAL_TASKS: TaskItem[] = [
  {
    id: 1,
    title: 'Configure Angular Router with dynamic /tasks/:id parameters',
    description: 'Read route params safely with ActivatedRoute and handle missing task IDs.',
    priority: 'High',
    status: 'Completed',
    assignee: 'Bhushan Bade',
    dueDate: '2026-12-12',
    notes: 'Verify RouterTestingHarness navigation tests pass.'
  },
  {
    id: 2,
    title: 'Implement authGuard as a UI navigation aid (not server security)',
    description: 'Redirect signed-out visitors away from /admin cleanly toward /login.',
    priority: 'High',
    status: 'In Progress',
    assignee: 'Alex Rivera',
    dueDate: '2026-12-13',
    notes: 'Actual authorization remains enforced on the Express/Laravel backend.'
  },
  {
    id: 3,
    title: 'Audit keyboard navigation, focus rings, and ARIA landmarks',
    description: 'Include skip-to-content link, aria-current="page", and screen-reader live regions.',
    priority: 'Medium',
    status: 'Pending',
    assignee: 'Sarah Chen',
    dueDate: '2026-12-15',
    notes: 'Confirm keyboard-only tab order matches visual hierarchy.'
  }
];

@Injectable({
  providedIn: 'root'
})
export class TaskDirectoryService {
  private readonly tasksSignal = signal<TaskItem[]>(INITIAL_TASKS);
  readonly tasks = this.tasksSignal.asReadonly();

  getById(id: number): TaskItem | undefined {
    return this.tasksSignal().find((task) => task.id === id);
  }

  toggleStatus(id: number): void {
    this.tasksSignal.update((items) =>
      items.map((item) => {
        if (item.id !== id) {
          return item;
        }
        const nextStatus: TaskStatus = item.status === 'Completed' ? 'In Progress' : 'Completed';
        return { ...item, status: nextStatus };
      })
    );
  }
}
