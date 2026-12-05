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

const initialTasks: TaskItem[] = [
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
    title: 'Implement Next.js server & client data fetching',
    category: 'Architecture',
    assignee: 'Bhushan Bade',
    priority: 'High',
    status: 'In Progress',
    dueDate: '2026-12-05',
    description: 'Combine async Server Components, loading.tsx, error.tsx, and /api/tasks.',
    notes: 'Use revalidatePath for server cache invalidation and AbortController on client fetches.'
  }
];

let tasksStore: TaskItem[] = [...initialTasks];

const TEAM_MEMBERS: TeamMember[] = [
  { id: 'bb', name: 'Bhushan Bade', role: 'Full Stack Intern', focus: 'React, TypeScript & Next.js', avatar: 'BB' },
  { id: 'ar', name: 'Alex Rivera', role: 'Frontend Engineer', focus: 'UI Systems & Accessibility', avatar: 'AR' },
  { id: 'sc', name: 'Sarah Chen', role: 'Backend Engineer', focus: 'APIs, PostgreSQL & Laravel', avatar: 'SC' },
  { id: 'dk', name: 'David Kim', role: 'QA & DevOps', focus: 'Testing & Build Pipelines', avatar: 'DK' }
];

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function fetchTasksAsync(options?: {
  search?: string;
  status?: string;
  delayMs?: number;
  simulateError?: boolean;
}): Promise<TaskItem[]> {
  if (options?.delayMs) {
    await sleep(options.delayMs);
  }
  if (options?.simulateError) {
    throw new Error('Failed to fetch tasks from data source.');
  }

  let result = [...tasksStore];
  if (options?.search?.trim()) {
    const q = options.search.trim().toLowerCase();
    result = result.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.assignee.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q)
    );
  }
  if (options?.status && options.status !== 'all') {
    result = result.filter((t) => t.status === options.status);
  }
  return result;
}

export async function fetchTaskByIdAsync(id: string, simulateError = false): Promise<TaskItem | undefined> {
  await sleep(60);
  if (simulateError) {
    throw new Error(`Unable to load task #${id} from server.`);
  }
  return tasksStore.find((task) => task.id === id);
}

export function createTaskRecord(input: Omit<TaskItem, 'id'>): TaskItem {
  const created: TaskItem = {
    ...input,
    id: String(Date.now())
  };
  tasksStore = [created, ...tasksStore];
  return created;
}

export function updateTaskStatusRecord(id: string, status: TaskStatus): TaskItem | null {
  const index = tasksStore.findIndex((t) => t.id === id);
  if (index === -1) return null;
  tasksStore[index] = { ...tasksStore[index], status };
  return tasksStore[index];
}

export function deleteTaskRecord(id: string): boolean {
  const before = tasksStore.length;
  tasksStore = tasksStore.filter((t) => t.id !== id);
  return tasksStore.length < before;
}

export function getAllTasks(): TaskItem[] {
  return tasksStore;
}

export function getTaskStats() {
  const total = tasksStore.length;
  const completed = tasksStore.filter((t) => t.status === 'Completed').length;
  const inProgress = tasksStore.filter((t) => t.status === 'In Progress').length;
  const pending = tasksStore.filter((t) => t.status === 'Pending').length;
  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

  return { total, completed, inProgress, pending, completionRate };
}

export function getTeamMembers(): TeamMember[] {
  return TEAM_MEMBERS;
}
