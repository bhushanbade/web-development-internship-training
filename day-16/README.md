# Day 16 — Angular Reactive Forms, HttpClient & RxJS Observables

Angular 20 application combining Reactive Forms (`FormBuilder`, built-in & custom validators), typed `HttpClient` requests, RxJS Observable pipelines (`map`, `catchError`, `finalize`, `takeUntilDestroyed`), loading/error/success feedback, and HTTP/validation unit tests.

## Key Modules

- `src/app/validators/task.validators.ts` — Custom reactive validators (`noBlankTextValidator`, `minTrimmedLengthValidator`)
- `src/app/components/task-form/task-form.component.*` — Validated Reactive Form displaying inline field feedback, submit disabling, loading text, and server error alerts
- `src/app/services/task-api.service.ts` — Typed `HttpClient` service returning RxJS `Observable<T>` streams
- `src/app/interceptors/mock-task-api.interceptor.ts` — Functional `HttpInterceptorFn` simulating `/api/tasks` CRUD responses and error simulation headers
- `src/app/services/task-api.service.spec.ts`, `src/app/components/task-form/task-form.component.spec.ts`, `src/app/app.spec.ts` — Karma/Jasmine specs using `provideHttpClientTesting()`

## Commands

```bash
npm install
npm start
npm run build
npm test
```
