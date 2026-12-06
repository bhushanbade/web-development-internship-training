# Day 11 — Authentication, Authorization Flow & Security Checklist

## 1. Authentication & RBAC Flow Diagram

```mermaid
sequenceDiagram
    actor User
    participant Client
    participant AuthRoute as Express /api/auth
    participant AuthMW as authenticate & authorizeRoles
    participant DB as PostgreSQL (users & tasks)

    User->>Client: Enter email & password
    Client->>AuthRoute: POST /api/auth/login
    AuthRoute->>DB: SELECT user by email ($1)
    DB-->>AuthRoute: user row (with password_hash, role)
    AuthRoute->>AuthRoute: bcrypt.compare(password, password_hash)
    alt Invalid credentials
        AuthRoute-->>Client: 401 Unauthorized
    else Valid credentials
        AuthRoute->>AuthRoute: jwt.sign({ sub, email, role }, JWT_SECRET, expiresIn)
        AuthRoute-->>Client: 200 OK { user, token }
    end

    Client->>AuthMW: POST /api/tasks (Authorization: Bearer <token>)
    AuthMW->>AuthMW: jwt.verify(token, JWT_SECRET)
    alt Missing / expired / tampered token
        AuthMW-->>Client: 401 Unauthorized
    else Valid token, role = 'intern'
        AuthMW-->>Client: 403 Forbidden (requires manager or admin)
    else Valid token, role = 'manager' or 'admin'
        AuthMW->>DB: INSERT INTO tasks ($1..$5)
        DB-->>Client: 201 Created { data: task }
    end
```

## 2. Role-Based Access Control (RBAC) Matrix

| Endpoint | Unauthenticated | `intern` | `manager` | `admin` |
| :--- | :--- | :--- | :--- | :--- |
| `POST /api/auth/register` | Allowed (creates `intern` only) | Allowed | Allowed | Allowed |
| `POST /api/auth/login` | Allowed | Allowed | Allowed | Allowed |
| `GET /api/auth/me` | `401` | `200` | `200` | `200` |
| `POST /api/auth/users` | `401` | `403` | `403` | `201` |
| `GET /api/tasks` & `/:id` | `401` | `200` | `200` | `200` |
| `POST /api/tasks` | `401` | `403` | `201` | `201` |
| `PATCH /api/tasks/:id` | `401` | `200` | `200` | `200` |
| `DELETE /api/tasks/:id` | `401` | `403` | `403` | `204` |

## 3. Security Checklist

- [x] **No plain-text passwords:** Passwords are salted and hashed with `bcryptjs` (`BCRYPT_ROUNDS=10`) before database insertion.
- [x] **Safe responses:** `password_hash` is explicitly excluded from `UserRepository.findPublicById`, `/register`, `/login`, and `/users` responses.
- [x] **Privilege escalation protection:** Public `POST /api/auth/register` hardcodes `role = 'intern'` and ignores any client-supplied `role`. Only admins can assign elevated roles via `POST /api/auth/users`.
- [x] **Secrets & token expiry:** Signing secret (`JWT_SECRET`) and expiration (`JWT_EXPIRES_IN=1h`) are externalized to environment variables; production startup throws if `JWT_SECRET` is absent or shorter than 16 characters.
- [x] **Authentication (`401`) vs Authorization (`403`):** Missing/malformed/expired JWTs return `401`; valid tokens whose role lacks endpoint permission return `403`.
- [x] **SQL injection protection:** All user and task queries use parameterized PostgreSQL placeholders (`$1`, `$2`, ...).
