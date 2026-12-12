import { TestBed } from '@angular/core/testing';
import type { CreateTaskPayload } from '../../models/task.model';
import { TaskFormComponent } from './task-form.component';

describe('TaskFormComponent Reactive Validation', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TaskFormComponent]
    }).compileComponents();
  });

  it('rejects whitespace-only or short titles and displays error message', () => {
    const fixture = TestBed.createComponent(TaskFormComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.form.controls.title.setValue('   ');
    component.form.controls.title.markAsDirty();
    fixture.detectChanges();

    expect(component.form.invalid).toBeTrue();
    expect(component.form.controls.title.hasError('blankText')).toBeTrue();

    component.form.controls.title.setValue('abc');
    component.form.controls.title.markAsTouched();
    fixture.detectChanges();

    expect(component.form.controls.title.hasError('minTrimmedLength')).toBeTrue();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.field-error')?.textContent).toContain('at least 5');
  });

  it('emits trimmed payload when valid form is submitted', () => {
    const fixture = TestBed.createComponent(TaskFormComponent);
    const component = fixture.componentInstance;
    let emitted: CreateTaskPayload | undefined;

    component.submitTask.subscribe((payload) => {
      emitted = payload;
    });

    component.form.patchValue({
      title: '  Validate Reactive Form Submit  ',
      priority: 'High',
      assignee: ' Bhushan Bade ',
      dueDate: '2026-12-21',
      description: '  Test notes '
    });
    fixture.detectChanges();

    expect(component.form.valid).toBeTrue();
    const formEl = (fixture.nativeElement as HTMLElement).querySelector('form')!;
    formEl.dispatchEvent(new Event('submit'));

    expect(emitted).toEqual({
      title: 'Validate Reactive Form Submit',
      priority: 'High',
      assignee: 'Bhushan Bade',
      dueDate: '2026-12-21',
      description: 'Test notes'
    });
  });
});
