import { TestBed } from '@angular/core/testing';
import { TaskService } from './task.service';

describe('TaskService', () => {
  let service: TaskService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TaskService);
  });

  it('computes initial metrics and filters tasks by query and status', () => {
    expect(service.totalCount()).toBe(4);
    expect(service.completedCount()).toBe(1);
    expect(service.filterTasks('Dependency Injection', 'all').length).toBe(1);
    expect(service.filterTasks('', 'Completed').length).toBe(1);
  });

  it('adds, toggles, and deletes tasks updates computed counts', () => {
    service.addTask('Write Day 15 Angular spec', 'High');
    expect(service.totalCount()).toBe(5);

    const added = service.tasks()[0];
    service.toggleStatus(added.id);
    expect(service.completedCount()).toBe(2);

    service.deleteTask(added.id);
    expect(service.totalCount()).toBe(4);
  });
});
