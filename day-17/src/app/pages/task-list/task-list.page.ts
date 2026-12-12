import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TaskDirectoryService } from '../../services/task-directory.service';

@Component({
  selector: 'app-task-list-page',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section aria-labelledby="tasks-heading">
      <div class="page-head">
        <div>
          <h2 id="tasks-heading">Sprint Tasks</h2>
          <p class="muted">Select any task to inspect route parameters at <code>/tasks/:id</code>.</p>
        </div>
      </div>

      <ul class="task-list">
        @for (task of taskDirectory.tasks(); track task.id) {
          <li class="task-card">
            <div class="task-card__body">
              <div class="badges">
                <span class="badge">{{ task.priority }}</span>
                <span class="badge badge--status">{{ task.status }}</span>
              </div>
              <h3>{{ task.title }}</h3>
              <p class="muted">{{ task.assignee }} &middot; Due {{ task.dueDate }}</p>
            </div>
            <div class="task-card__actions">
              <a
                class="btn-link"
                [routerLink]="['/tasks', task.id]"
                [attr.aria-label]="'View details for task ' + task.id + ': ' + task.title"
              >
                View Details
              </a>
            </div>
          </li>
        }
      </ul>
    </section>
  `,
  styles: `
    .page-head { margin-bottom: 1rem; }
    h2 { margin: 0 0 0.25rem; font-size: 1.3rem; }
    .muted { margin: 0; color: #475569; font-size: 0.9rem; }
    .task-list {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }
    .task-card {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      padding: 1rem 1.25rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 1rem;
    }
    .task-card h3 { margin: 0.35rem 0 0.2rem; font-size: 1rem; }
    .badges { display: flex; gap: 0.45rem; }
    .badge {
      background: #e2e8f0;
      color: #334155;
      font-size: 0.75rem;
      font-weight: 600;
      padding: 0.15rem 0.55rem;
      border-radius: 999px;
    }
    .badge--status { background: #dbeafe; color: #1d4ed8; }
    .btn-link {
      display: inline-block;
      background: #2563eb;
      color: #ffffff;
      text-decoration: none;
      padding: 0.5rem 0.9rem;
      border-radius: 8px;
      font-size: 0.85rem;
      font-weight: 600;
      white-space: nowrap;
    }
    .btn-link:focus-visible { outline: 3px solid #93c5fd; outline-offset: 2px; }
  `
})
export class TaskListPageComponent {
  protected readonly taskDirectory = inject(TaskDirectoryService);
}
