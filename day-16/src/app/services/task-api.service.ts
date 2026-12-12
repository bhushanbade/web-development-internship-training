import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { catchError, map, type Observable, throwError } from 'rxjs';
import type {
  CreateTaskPayload,
  SingleTaskResponse,
  TaskItem,
  TaskListResponse,
  TaskStatus
} from '../models/task.model';

@Injectable({
  providedIn: 'root'
})
export class TaskApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api/tasks';

  getTasks(simulateError = false): Observable<TaskItem[]> {
    const headers = simulateError
      ? new HttpHeaders({ 'x-simulate-error': 'true' })
      : undefined;

    return this.http.get<TaskListResponse>(this.baseUrl, { headers }).pipe(
      map((response) => response.data),
      catchError((err: unknown) => this.handleHttpError(err, 'Failed to load tasks from API.'))
    );
  }

  createTask(payload: CreateTaskPayload, simulateError = false): Observable<TaskItem> {
    const headers = simulateError
      ? new HttpHeaders({ 'x-simulate-error': 'true' })
      : undefined;

    return this.http.post<SingleTaskResponse>(this.baseUrl, payload, { headers }).pipe(
      map((response) => response.data),
      catchError((err: unknown) => this.handleHttpError(err, 'Failed to create task.'))
    );
  }

  updateTaskStatus(id: number, status: TaskStatus): Observable<TaskItem> {
    return this.http
      .patch<SingleTaskResponse>(`${this.baseUrl}/${id}`, { status })
      .pipe(
        map((response) => response.data),
        catchError((err: unknown) => this.handleHttpError(err, 'Failed to update task status.'))
      );
  }

  deleteTask(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`).pipe(
      catchError((err: unknown) => this.handleHttpError(err, 'Failed to delete task.'))
    );
  }

  private handleHttpError(err: unknown, fallbackMessage: string): Observable<never> {
    if (err instanceof HttpErrorResponse) {
      const serverMsg =
        typeof err.error?.message === 'string' ? err.error.message : err.message || fallbackMessage;
      return throwError(() => new Error(serverMsg));
    }
    return throwError(() => new Error(fallbackMessage));
  }
}
