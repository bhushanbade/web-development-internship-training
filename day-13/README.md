# Day 13 — Laravel Fundamentals

Laravel 11 RESTful module covering routing, controllers, middleware, configuration/`.env`, database migrations, and custom Artisan commands.

## Architecture & Key Files

- `bootstrap/app.php` — Registers `routes/web.php`, `routes/api.php`, `routes/console.php`, and the `request.timing` middleware alias
- `routes/api.php` — Exposes `GET /api/health` and `Route::apiResource('tasks', TaskController::class)` wrapped in `request.timing`
- `app/Http/Middleware/RequestTimingMiddleware.php` — Measures request duration and adds `X-Response-Time-Ms` header
- `app/Http/Controllers/TaskController.php` — Implements validated `index`, `store`, `show`, `update`, and `destroy` actions
- `app/Models/Task.php` — Eloquent model defining `STATUSES`, `PRIORITIES`, `$fillable`, and `$casts`
- `database/migrations/2026_12_08_000001_create_tasks_table.php` — Schema migration for `tasks` with composite `(status, priority)` index
- `app/Console/Commands/TaskSummaryCommand.php` — Custom Artisan command (`php artisan tasks:summary`)
- `config/app.php`, `config/database.php`, `.env.example` — Environment-driven configuration

## API Endpoints

| Method | Path | Controller Action |
|--------|------|-------------------|
| `GET` | `/api/health` | Health closure |
| `GET` | `/api/tasks` | `TaskController@index` |
| `POST` | `/api/tasks` | `TaskController@store` |
| `GET` | `/api/tasks/{task}` | `TaskController@show` |
| `PATCH` | `/api/tasks/{task}` | `TaskController@update` |
| `DELETE` | `/api/tasks/{task}` | `TaskController@destroy` |

## Commands (inside a Composer-installed Laravel environment)

```bash
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate
php artisan route:list
php artisan tasks:summary
php artisan serve
```
