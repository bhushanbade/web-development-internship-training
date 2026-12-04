import { StatsDatabase, Task, NavigationItem } from '../types';

export const initialStats: StatsDatabase = {
  today: {
    totalTasks: 8,
    completedTasks: 3,
    activeProjects: 4,
    teamAvailability: '92%',
    trends: {
      totalTasks: '+2 added today',
      completedTasks: '38% done',
      activeProjects: 'On track',
      teamAvailability: '4 members online'
    }
  },
  week: {
    totalTasks: 24,
    completedTasks: 18,
    activeProjects: 5,
    teamAvailability: '90%',
    trends: {
      totalTasks: '+6 this week',
      completedTasks: '75% done',
      activeProjects: '+1 new sprint',
      teamAvailability: 'Steady pace'
    }
  },
  month: {
    totalTasks: 96,
    completedTasks: 82,
    activeProjects: 8,
    teamAvailability: '94%',
    trends: {
      totalTasks: '+18% this month',
      completedTasks: '85% average',
      activeProjects: '3 finished',
      teamAvailability: 'Full team active'
    }
  }
};

export const initialTasks: Task[] = [
  {
    id: 101,
    title: 'Design database tables for users and tasks',
    category: 'Backend',
    assignee: 'Bhushan Bade',
    priority: 'High',
    status: 'In Progress',
    dueDate: '2026-11-28',
    description: 'Plan how user accounts and tasks connect cleanly in PostgreSQL.'
  },
  {
    id: 102,
    title: 'Add clear error hints to the Create Task form',
    category: 'Frontend',
    assignee: 'Bhushan Bade',
    priority: 'High',
    status: 'Completed',
    dueDate: '2026-11-26',
    description: 'Show helpful messages only after someone finishes typing in a box.'
  },
  {
    id: 103,
    title: 'Cancel old search requests when typing fast',
    category: 'Architecture',
    assignee: 'Alex Rivera',
    priority: 'High',
    status: 'Completed',
    dueDate: '2026-11-26',
    description: 'Keep search results accurate by stopping outdated background requests.'
  },
  {
    id: 104,
    title: 'Add loading, empty, error, and success views',
    category: 'Frontend',
    assignee: 'Sarah Chen',
    priority: 'Medium',
    status: 'Completed',
    dueDate: '2026-11-27',
    description: 'Show loading placeholders, retry buttons, and toast alerts.'
  },
  {
    id: 105,
    title: 'Build Express API endpoints for tasks',
    category: 'Backend',
    assignee: 'David Kim',
    priority: 'Medium',
    status: 'In Progress',
    dueDate: '2026-11-29',
    description: 'Create clean GET, POST, PATCH, and DELETE routes.'
  },
  {
    id: 106,
    title: 'Plan shared page layout for Next.js routes',
    category: 'Architecture',
    assignee: 'Sarah Chen',
    priority: 'Low',
    status: 'Pending',
    dueDate: '2026-12-02',
    description: 'Prepare shared navigation and page loading patterns.'
  },
  {
    id: 107,
    title: 'Write automated tests for search and form rules',
    category: 'Testing',
    assignee: 'David Kim',
    priority: 'Medium',
    status: 'Pending',
    dueDate: '2026-12-04',
    description: 'Check that validation messages and list filters work as expected.'
  },
  {
    id: 108,
    title: 'Make reusable Button, Input, and Table components',
    category: 'Training',
    assignee: 'Bhushan Bade',
    priority: 'High',
    status: 'In Progress',
    dueDate: '2026-11-27',
    description: 'Share clean, keyboard-friendly building blocks across the whole app.'
  }
];

export const navigationItems: NavigationItem[] = [
  { id: 'overview', label: 'Overview', icon: 'LayoutDashboard', badge: null },
  { id: 'tasks', label: 'Tasks', icon: 'CheckSquare', badge: null },
  { id: 'team', label: 'Team', icon: 'Users', badge: null },
  { id: 'analytics', label: 'Progress', icon: 'BarChart3', badge: null },
  { id: 'settings', label: 'Settings', icon: 'Settings', badge: null }
];
