# Day 14 — Eloquent Relationships & Validation Flow

## Relationship Diagram

```mermaid
erDiagram
    PROJECTS ||--o{ TASKS : "hasMany (project_id)"
    USERS ||--o{ TASKS : "hasMany (assignee_id)"
    TASKS }o--|| PROJECTS : "belongsTo"
    TASKS }o--o| USERS : "belongsTo (nullable)"

    PROJECTS {
        bigint id PK
        string name
        text description
        enum status
        timestamp created_at
    }

    USERS {
        bigint id PK
        string name
        string email UK
        string password
        enum role
        timestamp created_at
    }

    TASKS {
        bigint id PK
        bigint project_id FK
        bigint assignee_id FK
        string title
        text description
        enum status
        enum priority
        date due_date
    }
```

## Notes
- **N+1 Prevention:** `TaskController::index` calls `Task::with(['project', 'assignee'])->paginate($perPage)` and `ProjectController::show` calls `$project->load(['tasks.assignee'])->loadCount('tasks')`.
- **Form Requests:** `StoreTaskRequest` and `UpdateTaskRequest` isolate validation rules (`exists:projects,id`, `exists:users,id`, `Rule::in(...)`) from controller methods and return structured `422 Unprocessable Entity` payloads automatically.
