import { HttpErrorResponse, HttpResponse, type HttpInterceptorFn } from '@angular/common/http';
import { delay, of, throwError } from 'rxjs';
import type { CreateTaskPayload, TaskItem, TaskStatus } from '../models/task.model';

let nextTaskId = 104;
let inMemoryTasks: TaskItem[] = [
  {
    id: 101,
    title: 'Configure Angular HttpClient with typed responses',
    description: 'Use provideHttpClient() and TypeScript response interfaces.',
    priority: 'High',
    status: 'Completed',
    assignee: 'Bhushan Bade',
    dueDate: '2026-12-12'
  },
  {
    id: 102,
    title: 'Build Reactive Form with synchronous & custom validators',
    description: 'Validate title length, whitespace, priority, assignee, and due date.',
    priority: 'High',
    status: 'In Progress',
    assignee: 'Alex Rivera',
    dueDate: '2026-12-14'
  },
  {
    id: 103,
    title: 'Handle RxJS Observable errors with catchError and loading state',
    description: 'Render clear retry feedback when HTTP requests fail.',
    priority: 'Medium',
    status: 'Pending',
    assignee: 'Sarah Chen',
    dueDate: '2026-12-16'
  }
];

/**
 * Simulates a backend REST API for standalone Angular demos while letting
 * HttpClient, Observables, and interceptors execute end-to-end.
 */
export const mockTaskApiInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith('/api/tasks')) {
    return next(req);
  }

  const shouldFail = req.headers.get('x-simulate-error') === 'true';
  if (shouldFail) {
    return throwError(
      () =>
        new HttpErrorResponse({
          status: 503,
          statusText: 'Service Unavailable',
          error: { message: 'Simulated API failure: database temporarily unreachable.' }
        })
    ).pipe(delay(220));
  }

  if (req.method === 'GET' && req.url === '/api/tasks') {
    return of(
      new HttpResponse({
        status: 200,
        body: { data: [...inMemoryTasks], total: inMemoryTasks.length }
      })
    ).pipe(delay(180));
  }

  if (req.method === 'POST' && req.url === '/api/tasks') {
    const body = req.body as CreateTaskPayload;
    if (!body?.title || body.title.trim().length < 5) {
      return throwError(
        () =>
          new HttpErrorResponse({
            status: 400,
            statusText: 'Bad Request',
            error: { message: 'Server rejected task: title must be at least 5 characters.' }
          })
      ).pipe(delay(150));
    }

    const created: TaskItem = {
      id: nextTaskId++,
      title: body.title.trim(),
      description: body.description?.trim() ?? '',
      priority: body.priority ?? 'Medium',
      status: 'Pending',
      assignee: body.assignee.trim(),
      dueDate: body.dueDate
    };
    inMemoryTasks = [created, ...inMemoryTasks];

    return of(new HttpResponse({ status: 201, body: { data: created } })).pipe(delay(200));
  }

  const idMatch = /^\/api\/tasks\/(\d+)$/.exec(req.url);
  if (idMatch) {
    const id = Number(idMatch[1]);
    const existing = inMemoryTasks.find((t) => t.id === id);
    if (!existing) {
      return throwError(
        () =>
          new HttpErrorResponse({
            status: 404,
            statusText: 'Not Found',
            error: { message: `Task ${id} was not found on the server.` }
          })
      );
    }

    if (req.method === 'PATCH') {
      const patch = req.body as Partial<{ status: TaskStatus }>;
      const updated: TaskItem = { ...existing, ...patch };
      inMemoryTasks = inMemoryTasks.map((t) => (t.id === id ? updated : t));
      return of(new HttpResponse({ status: 200, body: { data: updated } })).pipe(delay(120));
    }

    if (req.method === 'DELETE') {
      inMemoryTasks = inMemoryTasks.filter((t) => t.id !== id);
      return of(new HttpResponse({ status: 204 })).pipe(delay(120));
    }
  }

  return next(req);
};
