-- 1. LIST VIEW: Paginated tasks joined with project and assignee (Parameterized $1, $2, $3)
SELECT
  t.id,
  t.title,
  t.status,
  t.priority,
  t.due_date,
  p.name AS project_name,
  u.name AS assignee_name
FROM tasks t
INNER JOIN projects p ON p.id = t.project_id
LEFT JOIN users u ON u.id = t.assignee_id
WHERE ($1::text IS NULL OR t.status = $1)
ORDER BY t.created_at DESC
LIMIT $2 OFFSET $3;

-- 2. DETAIL VIEW: Single task with project, assignee, and aggregated comments
SELECT
  t.id,
  t.title,
  t.description,
  t.status,
  t.priority,
  t.due_date,
  p.name AS project_name,
  u.name AS assignee_name,
  COALESCE(
    JSON_AGG(
      JSON_BUILD_OBJECT(
        'comment_id', c.id,
        'author', cu.name,
        'body', c.body,
        'created_at', c.created_at
      ) ORDER BY c.created_at ASC
    ) FILTER (WHERE c.id IS NOT NULL),
    '[]'::json
  ) AS comments
FROM tasks t
INNER JOIN projects p ON p.id = t.project_id
LEFT JOIN users u ON u.id = t.assignee_id
LEFT JOIN task_comments c ON c.task_id = t.id
LEFT JOIN users cu ON cu.id = c.author_id
WHERE t.id = $1
GROUP BY t.id, p.name, u.name;

-- 3. SUMMARY VIEW: Task counts per project & status breakdown
SELECT
  p.id AS project_id,
  p.name AS project_name,
  COUNT(t.id) AS total_tasks,
  COUNT(t.id) FILTER (WHERE t.status = 'Completed') AS completed_tasks,
  COUNT(t.id) FILTER (WHERE t.status = 'In Progress') AS in_progress_tasks,
  COUNT(t.id) FILTER (WHERE t.status = 'Pending') AS pending_tasks
FROM projects p
LEFT JOIN tasks t ON t.project_id = p.id
GROUP BY p.id, p.name
ORDER BY p.id;

-- 4. TRANSACTION EXAMPLE: Reassign task and record audit comment atomically
BEGIN;
UPDATE tasks
SET assignee_id = $1, status = 'In Progress', updated_at = NOW()
WHERE id = $2;

INSERT INTO task_comments (task_id, author_id, body)
VALUES ($2, $3, 'Reassigned task and started work.');
COMMIT;
