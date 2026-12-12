import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  createTaskRequest,
  deleteTaskRequest,
  fetchAuditLogs,
  fetchWorkspaceData,
  loginRequest,
  registerRequest,
  updateTaskStatusRequest
} from './api/capstoneClient';
import type {
  AuditLogItem,
  AuthUser,
  PaginationMeta,
  ProjectItem,
  TaskJoined,
  TaskPriority,
  TaskSummary
} from './types';
import './App.css';

const EMPTY_SUMMARY: TaskSummary = { total: 0, completed: 0, in_progress: 0, pending: 0 };
const EMPTY_META: PaginationMeta = {
  page: 1,
  limit: 5,
  total: 0,
  totalPages: 0,
  hasNextPage: false,
  hasPrevPage: false
};

export function App() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);

  // Auth form state
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [nameInput, setNameInput] = useState('');
  const [emailInput, setEmailInput] = useState('manager@pugarch.dev');
  const [passwordInput, setPasswordInput] = useState('ManagerPass1!');
  const [authLoading, setAuthLoading] = useState(false);

  // Workspace state
  const [tasks, setTasks] = useState<TaskJoined[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>(EMPTY_META);
  const [summary, setSummary] = useState<TaskSummary>(EMPTY_SUMMARY);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [users, setUsers] = useState<AuthUser[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);

  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('all');
  const [projectFilter, setProjectFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // New task form (admin / manager)
  const [newTitle, setNewTitle] = useState('');
  const [newProjectId, setNewProjectId] = useState<number>(1);
  const [newAssigneeId, setNewAssigneeId] = useState<string>('3');
  const [newPriority, setNewPriority] = useState<TaskPriority>('Medium');

  const loadWorkspace = useCallback(async () => {
    if (!token || !user) return;
    setLoading(true);
    setError(null);
    try {
      const data = await fetchWorkspaceData(token, {
        page,
        status: statusFilter,
        projectId: projectFilter,
        search
      });
      setTasks(data.tasks);
      setMeta(data.meta);
      setSummary(data.summary);
      setProjects(data.projects);
      setUsers(data.users);
      if (user.role === 'admin' || user.role === 'manager') {
        setAuditLogs(await fetchAuditLogs(token));
      } else {
        setAuditLogs([]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load capstone workspace.');
    } finally {
      setLoading(false);
    }
  }, [token, user, page, statusFilter, projectFilter, search]);

  useEffect(() => {
    void loadWorkspace();
  }, [loadWorkspace]);

  async function handleAuthSubmit(e: FormEvent) {
    e.preventDefault();
    setAuthLoading(true);
    setError(null);
    try {
      const res =
        authMode === 'login'
          ? await loginRequest(emailInput, passwordInput)
          : await registerRequest(nameInput, emailInput, passwordInput);
      setUser(res.user);
      setToken(res.token);
      setToast(`Signed in as ${res.user.name} (${res.user.role}).`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setAuthLoading(false);
    }
  }

  async function quickLogin(email: string, password: string) {
    setAuthLoading(true);
    setError(null);
    try {
      const res = await loginRequest(email, password);
      setUser(res.user);
      setToken(res.token);
      setPage(1);
      setToast(`Signed in as ${res.user.name} (${res.user.role}).`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Demo sign-in failed.');
    } finally {
      setAuthLoading(false);
    }
  }

  function handleLogout() {
    setUser(null);
    setToken(null);
    setTasks([]);
    setAuditLogs([]);
    setToast('Signed out.');
  }

  async function handleCreateTask(e: FormEvent) {
    e.preventDefault();
    if (!token) return;
    setError(null);
    try {
      const created = await createTaskRequest(token, {
        projectId: Number(newProjectId),
        assigneeId: newAssigneeId ? Number(newAssigneeId) : null,
        title: newTitle,
        priority: newPriority
      });
      setNewTitle('');
      setPage(1);
      setToast(`Created task "${created.title}".`);
      await loadWorkspace();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create task.');
    }
  }

  async function handleToggle(task: TaskJoined) {
    if (!token) return;
    const nextStatus = task.status === 'Completed' ? 'In Progress' : 'Completed';
    try {
      await updateTaskStatusRequest(token, task.id, nextStatus);
      await loadWorkspace();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update task.');
    }
  }

  async function handleDelete(id: number) {
    if (!token) return;
    try {
      await deleteTaskRequest(token, id);
      setToast('Task deleted by admin.');
      await loadWorkspace();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete task.');
    }
  }

  if (!user || !token) {
    return (
      <div className="auth-shell">
        <div className="auth-card">
          <span className="pill">Day 20 &middot; Full-Stack Capstone</span>
          <h1>PugArch Task Hub</h1>
          <p className="muted">Role-based task management (React, TypeScript, Express RBAC, PostgreSQL).</p>

          {error && <div className="banner banner--error" role="alert">{error}</div>}

          <div className="demo-roles">
            <span className="demo-label">Quick Demo Login:</span>
            <button type="button" onClick={() => void quickLogin('admin@pugarch.dev', 'AdminPass1!')}>
              Admin Demo
            </button>
            <button type="button" onClick={() => void quickLogin('manager@pugarch.dev', 'ManagerPass1!')}>
              Manager Demo
            </button>
            <button type="button" onClick={() => void quickLogin('intern@pugarch.dev', 'InternPass1!')}>
              Intern Demo
            </button>
          </div>

          <form className="auth-form" onSubmit={(e) => void handleAuthSubmit(e)}>
            {authMode === 'register' && (
              <input
                type="text"
                placeholder="Full name"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                required
              />
            )}
            <input
              type="email"
              aria-label="Email"
              placeholder="Email address"
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              required
            />
            <input
              type="password"
              aria-label="Password"
              placeholder="Password"
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              required
            />
            <button type="submit" className="btn-primary" disabled={authLoading}>
              {authLoading ? 'Signing in...' : authMode === 'login' ? 'Sign In' : 'Register (Intern)'}
            </button>
          </form>

          <button
            type="button"
            className="link-switch"
            onClick={() => setAuthMode((m) => (m === 'login' ? 'register' : 'login'))}
          >
            {authMode === 'login' ? 'Need an intern account? Register' : 'Already have an account? Sign In'}
          </button>
        </div>
      </div>
    );
  }

  const canCreate = user.role === 'admin' || user.role === 'manager';
  const canDelete = user.role === 'admin';

  return (
    <div className="shell">
      <header className="topbar">
        <div>
          <span className="pill">Day 20 Capstone &middot; Role: {user.role.toUpperCase()}</span>
          <h1>PugArch Task Hub</h1>
          <p>Signed in as <strong>{user.name}</strong> ({user.email})</p>
        </div>
        <button type="button" className="btn-secondary" onClick={handleLogout}>
          Sign Out
        </button>
      </header>

      {toast && <div className="banner banner--success" role="status">{toast}</div>}
      {error && <div className="banner banner--error" role="alert">{error}</div>}

      <section className="stats-grid" aria-label="Sprint metrics">
        <div className="stat-card"><span>Total Tasks</span><strong>{summary.total}</strong></div>
        <div className="stat-card"><span>Completed</span><strong>{summary.completed}</strong></div>
        <div className="stat-card"><span>In Progress</span><strong>{summary.in_progress}</strong></div>
        <div className="stat-card"><span>Pending</span><strong>{summary.pending}</strong></div>
      </section>

      {canCreate ? (
        <form className="card create-grid" onSubmit={(e) => void handleCreateTask(e)}>
          <input
            type="text"
            aria-label="New task title"
            placeholder="Create a sprint task (admin/manager)..."
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
          />
          <select aria-label="Project" value={newProjectId} onChange={(e) => setNewProjectId(Number(e.target.value))}>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
          <select aria-label="Assignee" value={newAssigneeId} onChange={(e) => setNewAssigneeId(e.target.value)}>
            <option value="">Unassigned</option>
            {users.map((u) => (
              <option key={u.id} value={u.id}>{u.name} ({u.role})</option>
            ))}
          </select>
          <select aria-label="Priority" value={newPriority} onChange={(e) => setNewPriority(e.target.value as TaskPriority)}>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>
          <button type="submit" className="btn-primary">+ Create Task</button>
        </form>
      ) : (
        <div className="banner banner--info" role="note">
          RBAC Notice: Logged in as <strong>intern</strong>. You can view and update task statuses, while task creation requires manager/admin and deletion requires admin.
        </div>
      )}

      <section className="card">
        <div className="toolbar">
          <input
            type="search"
            aria-label="Search tasks"
            placeholder="Search tasks or assignees..."
            value={search}
            onChange={(e) => { setPage(1); setSearch(e.target.value); }}
          />
          <select aria-label="Project filter" value={projectFilter} onChange={(e) => { setPage(1); setProjectFilter(e.target.value); }}>
            <option value="all">All Projects</option>
            {projects.map((p) => (
              <option key={p.id} value={String(p.id)}>{p.name}</option>
            ))}
          </select>
          <select aria-label="Status filter" value={statusFilter} onChange={(e) => { setPage(1); setStatusFilter(e.target.value); }}>
            <option value="all">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>
        </div>

        {loading ? (
          <p className="muted">Syncing workspace...</p>
        ) : tasks.length === 0 ? (
          <p className="muted">No matching tasks found.</p>
        ) : (
          <ul className="task-list">
            {tasks.map((task) => (
              <li key={task.id} className="task-row">
                <div>
                  <div className="tags">
                    <span className="tag">{task.project_name}</span>
                    <span className="tag">{task.priority}</span>
                    <span className="tag tag--blue">{task.status}</span>
                  </div>
                  <h3>{task.title}</h3>
                  <small>Assignee: {task.assignee_name ?? 'Unassigned'} &middot; Due {task.due_date}</small>
                </div>
                <div className="row-actions">
                  <button type="button" className="btn-secondary" onClick={() => void handleToggle(task)}>
                    {task.status === 'Completed' ? 'Reopen' : 'Complete'}
                  </button>
                  {canDelete && (
                    <button type="button" className="btn-danger" onClick={() => void handleDelete(task.id)}>
                      Delete
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}

        <div className="pagination">
          <button type="button" className="btn-secondary" disabled={!meta.hasPrevPage} onClick={() => setPage((p) => Math.max(1, p - 1))}>
            Previous
          </button>
          <span>Page {meta.totalPages === 0 ? 0 : meta.page} of {meta.totalPages} ({meta.total} tasks)</span>
          <button type="button" className="btn-secondary" disabled={!meta.hasNextPage} onClick={() => setPage((p) => p + 1)}>
            Next
          </button>
        </div>
      </section>

      {auditLogs.length > 0 && (
        <section className="card" aria-label="Audit trail">
          <h2>Recent Audit Activity ({auditLogs.length})</h2>
          <ul className="audit-list">
            {auditLogs.slice(0, 5).map((entry) => (
              <li key={entry.id}>
                <strong>{entry.action}</strong> &mdash; {entry.summary} <em>({entry.actor_name ?? 'System'})</em>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

export default App;
