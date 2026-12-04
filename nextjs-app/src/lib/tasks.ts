export type TaskStatus = 'In Progress' | 'Completed' | 'Pending';
export type TaskPriority = 'Low' | 'Medium' | 'High';
export type TaskCategory = 'Frontend' | 'Backend' | 'Architecture' | 'Testing' | 'Training';

export interface TaskItem {
  id: string;
  title: string;
  category: TaskCategory;
  assignee: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: string;
  description: string;
  notes: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  focus: string;
  avatar: string;
}

const TASKS: TaskItem[] = [
  {
    id: '101',
    title: 'Design database tables for users and tasks',
    category: 'Backend',
    assignee: 'Bhushan Bade',
    priority: 'High',
    status: 'In Progress',
    dueDate: '2026-11-28',
    description: 'Plan how user accounts and tasks connect cleanly in PostgreSQL.',
    notes: 'Include foreign keys, created_at timestamps, and indexes on status and priority.'
  },
  {
    id: '102',
    title: 'Add clear error hints to the Create Task form',
    category: 'Frontend',
    assignee: 'Bhushan Bade',
    priority: 'High',
    status: 'Completed',
    dueDate: '2026-11-26',
    description: 'Show helpful messages only after someone finishes typing in a box.',
    notes: 'Touch tracking via onBlur plus aria-invalid and aria-describedby bindings.'
  },
  {
    id: '103',
    title: 'Cancel old search requests when typing fast',
    category: 'Architecture',
    assignee: 'Alex Rivera',
    priority: 'High',
    status: 'Completed',
    dueDate: '2026-11-26',
    description: 'Keep search results accurate by stopping outdated background requests.',
    notes: 'Uses AbortController inside useEffect cleanup alongside a 280ms debounce.'
  },
  {
    id: '104',
    title: 'Add loading, empty, error, and success views',
    category: 'Frontend',
    assignee: 'Sarah Chen',
    priority: 'Medium',
    status: 'Completed',
    dueDate: '2026-11-27',
    description: 'Show loading placeholders, retry buttons, and toast alerts.',
    notes: 'Separates Skeleton loading, ErrorAlert recovery, EmptyState, and Toast feedback.'
  },
  {
    id: '105',
    title: 'Build Express API endpoints for tasks',
    category: 'Backend',
    assignee: 'David Kim',
    priority: 'Medium',
    status: 'In Progress',
    dueDate: '2026-11-29',
    description: 'Create clean GET, POST, PATCH, and DELETE routes.',
    notes: 'Follow router -> controller -> service separation with centralized error middleware.'
  },
  {
    id: '106',
    title: 'Build Next.js App Router pages & shared layouts',
    category: 'Architecture',
    assignee: 'Bhushan Bade',
    priority: 'High',
    status: 'In Progress',
    dueDate: '2026-12-04',
    description: 'Use app/ layouts, nested /tasks routes, and dynamic /tasks/[id] detail pages.',
    notes: 'Keep layouts and pages as Server Components; isolate interactive state in Client Components.'
  },
  {
    id: '107',
    title: 'Write automated tests for search and form rules',
    category: 'Testing',
    assignee: 'David Kim',
    priority: 'Medium',
    status: 'Pending',
    dueDate: '2026-12-05',
    description: 'Check that validation messages and list filters work as expected.',
    notes: 'Verify accessible roles, keyboard navigation, and error recovery flows.'
  }
];

const TEAM_MEMBERS: TeamMember[] = [
  { id: 'bb', name: 'Bhushan Bade', role: 'Full Stack Intern', focus: 'React, TypeScript & Next.js', avatar: 'BB' },
  { id: 'ar', name: 'Alex Rivera', role: 'Frontend Engineer', focus: 'UI Systems & Accessibility', avatar: 'AR' },
  { id: 'sc', name: 'Sarah Chen', role: 'Backend Engineer', focus: 'APIs, PostgreSQL & Laravel', avatar: 'SC' },
  { id: 'dk', name: 'David Kim', role: 'QA & DevOps', focus: 'Testing & Build Pipelines', avatar: 'DK' }
];

export function getAllTasks(): TaskItem[] {
  return TASKS;
}

export function getTaskById(id: string): TaskItem | undefined {
  return TASKS.find((task) => task.id === id);
}

export function getTaskStats() {
  const total = TASKS.length;
  const completed = TASKS.filter((t) => t.status === 'Completed').length;
  const inProgress = TASKS.filter((t) => t.status === 'In Progress').length;
  const pending = TASKS.filter((t) => t.status === 'Pending').length;
  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

  return { total, completed, inProgress, pending, completionRate };
}

export function getTeamMembers(): TeamMember[] {
  return TEAM_MEMBERS;
}
