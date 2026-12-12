import { Component, effect, inject, input, output } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import type { CreateTaskPayload, TaskPriority } from '../../models/task.model';
import { minTrimmedLengthValidator, noBlankTextValidator } from '../../validators/task.validators';

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './task-form.component.html',
  styleUrl: './task-form.component.css'
})
export class TaskFormComponent {
  private readonly fb = inject(FormBuilder);

  readonly submitting = input(false);
  readonly serverError = input<string | null>(null);
  readonly resetCounter = input(0);
  readonly submitTask = output<CreateTaskPayload>();

  readonly form = this.fb.nonNullable.group({
    title: [
      '',
      [
        Validators.required,
        noBlankTextValidator,
        minTrimmedLengthValidator(5),
        Validators.maxLength(120)
      ]
    ],
    priority: ['Medium' as TaskPriority, [Validators.required]],
    assignee: [
      'Bhushan Bade',
      [Validators.required, noBlankTextValidator, minTrimmedLengthValidator(2)]
    ],
    dueDate: ['2026-12-20', [Validators.required]],
    description: ['', [Validators.maxLength(500)]]
  });

  constructor() {
    effect(() => {
      const counter = this.resetCounter();
      if (counter > 0) {
        this.form.reset({
          title: '',
          priority: 'Medium',
          assignee: 'Bhushan Bade',
          dueDate: '2026-12-20',
          description: ''
        });
      }
    });
  }

  protected hasError(controlName: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[controlName];
    return control.invalid && (control.touched || control.dirty);
  }

  protected onSubmit(): void {
    if (this.form.invalid || this.submitting()) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    this.submitTask.emit({
      title: raw.title.trim(),
      priority: raw.priority,
      assignee: raw.assignee.trim(),
      dueDate: raw.dueDate,
      description: raw.description.trim()
    });
  }
}
