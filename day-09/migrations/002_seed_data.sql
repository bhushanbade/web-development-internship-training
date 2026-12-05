-- Migration 002: Seed Sample Users, Projects, Tasks & Comments

BEGIN;

INSERT INTO users (name, email, password_hash, role) VALUES
  ('Bhushan Bade', 'bhushan@pugarch.dev', '$2a$10$examplehash1', 'intern'),
  ('Alex Rivera', 'alex@pugarch.dev', '$2a$10$examplehash2', 'manager'),
  ('Sarah Chen', 'sarah@pugarch.dev', '$2a$10$examplehash3', 'admin')
ON CONFLICT (email) DO NOTHING;

INSERT INTO projects (name, description, status) VALUES
  ('PugArch Task Hub', 'Role-based task management capstone', 'active'),
  ('API Modernization', 'PostgreSQL & Express migration', 'active');

INSERT INTO tasks (project_id, assignee_id, title, description, status, priority, due_date) VALUES
  (1, 1, 'Design PostgreSQL schema', 'Create tables, keys, constraints, and indexes', 'Completed', 'High', '2026-12-07'),
  (1, 2, 'Build parameterized repository queries', 'Prevent SQL injection using $1 placeholders', 'In Progress', 'High', '2026-12-08'),
  (2, 3, 'Set up connection pool & health check', 'Configure pg.Pool with environment variables', 'Pending', 'Medium', '2026-12-09');

INSERT INTO task_comments (task_id, author_id, body) VALUES
  (1, 2, 'Schema looks clean. Added composite index on (status, priority).'),
  (2, 1, 'Parameterized list and summary queries are ready for review.');

COMMIT;
