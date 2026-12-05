# Day 9: PostgreSQL Data Modeling & ER Diagram

## Entity-Relationship Diagram

```mermaid
erDiagram
    USERS ||--o{ TASKS : "assigned_to"
    PROJECTS ||--o{ TASKS : "contains"
    TASKS ||--o{ TASK_COMMENTS : "has"
    USERS ||--o{ TASK_COMMENTS : "authors"

    USERS {
        serial id PK
        varchar name
        varchar email UK
        varchar role
        timestamp created_at
    }

    PROJECTS {
        serial id PK
        varchar name
        varchar status
        timestamp created_at
    }

    TASKS {
        serial id PK
        int project_id FK
        int assignee_id FK
        varchar title
        text description
        varchar status
        varchar priority
        date due_date
        timestamp created_at
        timestamp updated_at
    }

    TASK_COMMENTS {
        serial id PK
        int task_id FK
        int author_id FK
        text body
        timestamp created_at
    }
```

## Key Design Notes
- **Constraints:** `CHECK` constraints enforce valid `role`, `status`, and `priority` values at the database level.
- **Indexes:** Composite and foreign-key indexes (`idx_tasks_status_priority`, `idx_tasks_assignee_id`, `idx_tasks_project_id`) accelerate list filtering and summary queries.
- **Safety:** All dynamic filters use parameterized placeholders (`$1`, `$2`) to prevent SQL injection.
