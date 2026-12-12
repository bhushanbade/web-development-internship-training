import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { TaskDirectoryService } from '../../services/task-directory.service';

@Component({
  selector: 'app-task-detail-page',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section aria-labelledby="detail-heading">
      <div class="back-row">
        <a routerLink="/tasks" class="back-link">&larr; Back to Tasks</a>
      </div>

      @if (task(); as item) {
        <article class="detail-card">
          <div class="badges">
            <span class="badge">Task #{{ item.id }}</span>
            <span class="badge badge--status">{{ item.status }}</span>
            <span class="badge">{{ item.priority }} Priority</span>
          </div>

          <h2 id="detail-heading">{{ item.title }}</h2>
          <p class="desc">{{ item.description }}</p>

          <dl class="meta-grid">
            <div>
              <dt>Assignee</dt>
              <dd>{{ item.assignee }}</dd>
            </div>
            <div>
              <dt>Due Date</dt>
              <dd>{{ item.dueDate }}</dd>
            </div>
            <div>
              <dt>Engineering Note</dt>
              <dd>{{ item.notes }}</dd>
            </div>
          </dl>

          <button type="button" class="btn-toggle" (click)="taskDirectory.toggleStatus(item.id)">
            {{ item.status === 'Completed' ? 'Mark as In Progress' : 'Mark as Completed' }}
          </button>
        </article>
      } @else {
        <div class="not-found" role="alert">
          <h2 id="detail-heading">Task Not Found</h2>
          <p>No task exists for route ID <code>{{ rawId() }}</code>.</p>
          <a routerLink="/tasks" class="btn-toggle">Return to Task List</a>
        </div>
      }
    </section>
  `,
  styles: `
    .back-row { margin-bottom: 0.9rem; }
    .back-link { color: #1d4ed8; font-weight: 600; text-decoration: none; }
    .detail-card, .not-found {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 14px;
      padding: 1.5rem;
    }
    .badges { display: flex; flex-wrap: wrap; gap: 0.45rem; margin-bottom: 0.75rem; }
    .badge {
      background: #e2e8f0;
      color: #334155;
      font-size: 0.75rem;
      font-weight: 600;
      padding: 0.18rem 0.6rem;
      border-radius: 999px;
    }
    .badge--status { background: #dbeafe; color: #1d4ed8; }
    h2 { margin: 0 0 0.5rem; font-size: 1.35rem; }
    .desc { color: #334155; line-height: 1.55; margin: 0 0 1rem; }
    .meta-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
      gap: 0.85rem;
      background: #f8fafc;
      padding: 1rem;
      border-radius: 10px;
      margin: 0 0 1rem;
    }
    dt { font-size: 0.78rem; color: #64748b; text-transform: uppercase; font-weight: 600; }
    dd { margin: 0.2rem 0 0; color: #0f172a; font-weight: 500; }
    .btn-toggle {
      display: inline-block;
      background: #2563eb;
      color: #ffffff;
      border: none;
      border-radius: 8px;
      padding: 0.55rem 1rem;
      font-weight: 600;
      text-decoration: none;
      cursor: pointer;
    }
  `
})
export class TaskDetailPageComponent {
  private readonly route = inject(ActivatedRoute);
  protected readonly taskDirectory = inject(TaskDirectoryService);

  protected readonly rawId = toSignal(
    this.route.paramMap.pipe(map((params) => params.get('id') ?? '')),
    { initialValue: '' }
  );

  protected readonly task = computed(() => {
    const id = Number(this.rawId());
    return Number.isInteger(id) && id > 0 ? this.taskDirectory.getById(id) : undefined;
  });
}
