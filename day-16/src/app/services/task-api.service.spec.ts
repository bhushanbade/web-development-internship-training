import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import type { TaskItem } from '../models/task.model';
import { TaskApiService } from './task-api.service';

describe('TaskApiService', () => {
  let service: TaskApiService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(TaskApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('fetches typed tasks via GET /api/tasks and maps data array', () => {
    const sampleTasks: TaskItem[] = [
      {
        id: 1,
        title: 'Test RxJS Observable',
        description: '',
        priority: 'High',
        status: 'Pending',
        assignee: 'Bhushan Bade',
        dueDate: '2026-12-20'
      }
    ];

    let actual: TaskItem[] = [];
    service.getTasks().subscribe((tasks) => {
      actual = tasks;
    });

    const req = httpMock.expectOne('/api/tasks');
    expect(req.request.method).toBe('GET');
    req.flush({ data: sampleTasks, total: 1 });

    expect(actual.length).toBe(1);
    expect(actual[0].title).toBe('Test RxJS Observable');
  });

  it('posts a new task and converts HTTP errors via catchError', () => {
    let errorMessage = '';
    service
      .createTask({
        title: 'Submit Task',
        description: '',
        priority: 'Medium',
        assignee: 'Alex Rivera',
        dueDate: '2026-12-22'
      })
      .subscribe({
        error: (err: Error) => {
          errorMessage = err.message;
        }
      });

    const req = httpMock.expectOne('/api/tasks');
    expect(req.request.method).toBe('POST');
    req.flush({ message: 'Database write rejected' }, { status: 500, statusText: 'Server Error' });

    expect(errorMessage).toBe('Database write rejected');
  });
});
