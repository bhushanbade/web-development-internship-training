import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SummaryStatComponent } from './components/summary-stat/summary-stat.component';
import { TaskCardComponent } from './components/task-card/task-card.component';
import type { TaskPriority } from './models/task.model';
import { TaskService } from './services/task.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [FormsModule, SummaryStatComponent, TaskCardComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly taskService = inject(TaskService);

  protected readonly searchQuery = signal('');
  protected readonly statusFilter = signal('all');
  protected readonly newTaskTitle = signal('');
  protected readonly newTaskPriority = signal<TaskPriority>('Medium');

  protected readonly filteredTasks = computed(() =>
    this.taskService.filterTasks(this.searchQuery(), this.statusFilter())
  );

  protected handleAddTask(): void {
    const title = this.newTaskTitle().trim();
    if (title.length < 3) {
      return;
    }
    this.taskService.addTask(title, this.newTaskPriority());
    this.newTaskTitle.set('');
  }
}
