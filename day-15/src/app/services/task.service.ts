import { computed, Injectable, signal } from '@angular/core';
import type { TaskItem, TaskPriority, TaskStatus } from '../models/task.model';

const INITIAL_TASKS: TaskItem[] = [
  {
    id: 1,
    title: 'Build reusable TaskCard component with input/output bindings',
    category: 'Angular UI',
    assignee: 'Bhushan Bade',
    priority: 'High',
    status: 'Completed',
    dueDate: '2026-12-12'
  },
  {
    id: 2,
    title: 'Provide TaskService via Angular root Dependency Injection',
    category: 'Architecture',
    assignee: 'Alex Rivera',
    priority: 'High',
    status: 'In Progress',
    dueDate: '2026-12-12'
  },
  {
    id: 3,
    title: 'Wire search and status filter bindings cleanly in template',
    category: 'Frontend',
    assignee: 'Sarah Chen',
    priority: 'Medium',
    status: 'Pending',
    dueDate: '2026-12-13'
  },
  {
    id: 4,
    title: 'Verify Angular CLI build and component unit tests',
    category: 'Testing',
    assignee: 'David Kim',
    priority: 'Low',
    status: 'Pending',
    dueDate: '2026-12-14'
  }
];

/**
 * Root-scoped injectable service managing task state and summary metrics.
 */
@Injectable({
  providedIn: 'root'
})
export class TaskService {
  private readonly tasksSignal = signal<TaskItem[]>(INITIAL_TASKS);
  private nextId = 5;

  readonly tasks = this.tasksSignal.asReadonly();
  readonly totalCount = computed(() => this.tasksSignal().length);
  readonly completedCount = computed(
    () => this.tasksSignal().filter((task) => task.status === 'Completed').length
  );
  readonly inProgressCount = computed(
    () => this.tasksSignal().filter((task) => task.status === 'In Progress').length
  );
  readonly pendingCount = computed(
    () => this.tasksSignal().filter((task) => task.status === 'Pending').length
  );

  filterTasks(searchTerm: string, statusFilter: string): TaskItem[] {
    const query = searchTerm.trim().toLowerCase();
    return this.tasksSignal().filter((task) => {
      const matchesStatus = statusFilter === 'all' || task.status === statusFilter;
      const matchesSearch =
        query.length === 0 ||
        task.title.toLowerCase().includes(query) ||
        task.assignee.toLowerCase().includes(query) ||
        task.category.toLowerCase().includes(query);
      return matchesStatus && matchesSearch;
    });
  }

  addTask(title: string, priority: TaskPriority = 'Medium'): void {
    const cleanTitle = title.trim();
    if (cleanTitle.length < 3) {
      return;
    }

    const newTask: TaskItem = {
      id: this.nextId++,
      title: cleanTitle,
      category: 'Angular',
      assignee: 'Bhushan Bade',
      priority,
      status: 'Pending',
      dueDate: '2026-12-15'
    };

    this.tasksSignal.update((current) => [newTask, ...current]);
  }

  toggleStatus(taskId: number): void {
    this.tasksSignal.update((current) =>
      current.map((task) => {
        if (task.id !== taskId) {
          return task;
        }
        const nextStatus: TaskStatus = task.status === 'Completed' ? 'In Progress' : 'Completed';
        return { ...task, status: nextStatus };
      })
    );
  }

  deleteTask(taskId: number): void {
    this.tasksSignal.update((current) => current.filter((task) => task.id !== taskId));
  }
}
