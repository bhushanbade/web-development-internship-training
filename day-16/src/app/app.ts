import { Component, DestroyRef, inject, type OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';
import { TaskFormComponent } from './components/task-form/task-form.component';
import type { CreateTaskPayload, TaskItem, TaskStatus } from './models/task.model';
import { TaskApiService } from './services/task-api.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [TaskFormComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  private readonly taskApi = inject(TaskApiService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly tasks = signal<TaskItem[]>([]);
  protected readonly isLoading = signal(false);
  protected readonly isSubmitting = signal(false);
  protected readonly loadError = signal<string | null>(null);
  protected readonly submitError = signal<string | null>(null);
  protected readonly successMessage = signal<string | null>(null);
  protected readonly simulateApiError = signal(false);
  protected readonly formResetCounter = signal(0);

  ngOnInit(): void {
    this.loadTasks();
  }

  protected loadTasks(): void {
    this.isLoading.set(true);
    this.loadError.set(null);

    this.taskApi
      .getTasks(this.simulateApiError())
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isLoading.set(false))
      )
      .subscribe({
        next: (items) => {
          this.tasks.set(items);
        },
        error: (err: Error) => {
          this.loadError.set(err.message);
        }
      });
  }

  protected handleCreateTask(payload: CreateTaskPayload): void {
    this.isSubmitting.set(true);
    this.submitError.set(null);
    this.successMessage.set(null);

    this.taskApi
      .createTask(payload, this.simulateApiError())
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isSubmitting.set(false))
      )
      .subscribe({
        next: (created) => {
          this.tasks.update((current) => [created, ...current]);
          this.formResetCounter.update((n) => n + 1);
          this.successMessage.set(`Task "${created.title}" created via POST /api/tasks.`);
        },
        error: (err: Error) => {
          this.submitError.set(err.message);
        }
      });
  }

  protected handleToggleStatus(task: TaskItem): void {
    const nextStatus: TaskStatus = task.status === 'Completed' ? 'In Progress' : 'Completed';
    this.taskApi
      .updateTaskStatus(task.id, nextStatus)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (updated) => {
          this.tasks.update((current) =>
            current.map((item) => (item.id === updated.id ? updated : item))
          );
        },
        error: (err: Error) => {
          this.loadError.set(err.message);
        }
      });
  }

  protected handleDelete(id: number): void {
    this.taskApi
      .deleteTask(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.tasks.update((current) => current.filter((item) => item.id !== id));
        },
        error: (err: Error) => {
          this.loadError.set(err.message);
        }
      });
  }

  protected toggleErrorSimulation(): void {
    this.simulateApiError.update((v) => !v);
  }
}
