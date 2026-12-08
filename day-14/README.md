# Day 14 — Laravel Eloquent, Relationships, Form Requests & Feature Tests

Laravel 11 relational module demonstrating parent–child Eloquent relationships (`Project` -> `Task` <- `User`), dedicated Form Request validation, eager-loaded API Resources with pagination, Factories, Seeders, and PHPUnit Feature Tests.

## Key Files

- **Models & Relationships:** `app/Models/Project.php` (`hasMany`), `app/Models/User.php` (`hasMany`), `app/Models/Task.php` (`belongsTo`)
- **Form Requests:** `app/Http/Requests/StoreTaskRequest.php`, `app/Http/Requests/UpdateTaskRequest.php`
- **API Resources:** `app/Http/Resources/ProjectResource.php`, `app/Http/Resources/TaskResource.php`
- **Controllers:** `app/Http/Controllers/ProjectController.php`, `app/Http/Controllers/TaskController.php`
- **Migrations, Factories & Seeder:** `database/migrations/*`, `database/factories/*`, `database/seeders/DatabaseSeeder.php`
- **Feature Tests:** `tests/Feature/TaskApiTest.php` + `phpunit.xml`
- **Docs & Samples:** `RELATIONSHIP_DIAGRAM.md`, `api_response_sample.json`

## Commands (inside a Composer-installed Laravel environment)

```bash
composer install
cp .env.example .env
php artisan migrate --seed
php artisan test
```
