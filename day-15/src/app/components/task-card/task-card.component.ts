import { Component, input, output } from '@angular/core';
import type { TaskItem } from '../../models/task.model';

@Component({
  selector: 'app-task-card',
  standalone: true,
  templateUrl: './task-card.component.html',
  styleUrl: './task-card.component.css'
})
export class TaskCardComponent {
  readonly task = input.required<TaskItem>();
  readonly toggleStatus = output<number>();
  readonly deleteTask = output<number>();

  onToggle(): void {
    this.toggleStatus.emit(this.task().id);
  }

  onDelete(): void {
    this.deleteTask.emit(this.task().id);
  }
}
