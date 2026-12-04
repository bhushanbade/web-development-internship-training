import { StatsDatabase, Task, NavigationItem } from '../types';

export const initialStats: StatsDatabase = {
  today: {
    totalTasks: 24,
    completedTasks: 16,
    activeProjects: 5,
    teamAvailability: "92%",
    trends: {
      totalTasks: "+4 from yesterday",
      completedTasks: "+12% completion rate",
      activeProjects: "On schedule",
      teamAvailability: "2 members on leave"
    }
  },
  week: {
    totalTasks: 118,
    completedTasks: 89,
    activeProjects: 8,
    teamAvailability: "88%",
    trends: {
      totalTasks: "+18% vs last week",
      completedTasks: "+8% vs target",
      activeProjects: "+2 new sprints",
      teamAvailability: "Normal capacity"
    }
  },
  month: {
    totalTasks: 480,
    completedTasks: 412,
    activeProjects: 14,
    teamAvailability: "90%",
    trends: {
      totalTasks: "+24% QoQ",
      completedTasks: "86% average rate",
      activeProjects: "4 delivered",
      teamAvailability: "Full quarterly health"
    }
  }
};

export const initialTasks: Task[] = [
  {
    id: 101,
    title: "Implement PostgreSQL relational schema with migrations",
    category: "Backend",
    assignee: "Bhushan Bade",
    priority: "High",
    status: "In Progress",
    dueDate: "2026-11-28",
    description: "Design relational models, foreign keys, and indexes for tasks and user roles."
  },
  {
    id: 102,
    title: "Build controlled task form with real-time field validation",
    category: "Frontend",
    assignee: "Bhushan Bade",
    priority: "High",
    status: "Completed",
    dueDate: "2026-11-26",
    description: "Ensure touch tracking, error feedback, and disabled submit state when invalid."
  },
  {
    id: 103,
    title: "Integrate useEffect cleanup with AbortController for search API",
    category: "Architecture",
    assignee: "Alex Rivera",
    priority: "High",
    status: "Completed",
    dueDate: "2026-11-26",
    description: "Cancel in-flight HTTP requests when query changes rapidly to avoid race conditions."
  },
  {
    id: 104,
    title: "Design 4 essential async UI states: loading, error, empty, success",
    category: "Frontend",
    assignee: "Sarah Chen",
    priority: "Medium",
    status: "Completed",
    dueDate: "2026-11-27",
    description: "Implement animated skeleton loaders, error retry banner, and dismissible toasts."
  },
  {
    id: 105,
    title: "Set up Express REST routes with centralized error middleware",
    category: "Backend",
    assignee: "David Kim",
    priority: "Medium",
    status: "In Progress",
    dueDate: "2026-11-29",
    description: "Establish standard response contracts and custom ApplicationError classes."
  },
  {
    id: 106,
    title: "Configure Next.js App Router hybrid layouts and server components",
    category: "Architecture",
    assignee: "Sarah Chen",
    priority: "Low",
    status: "Pending",
    dueDate: "2026-12-02",
    description: "Investigate server-side rendering and streaming with Suspense."
  },
  {
    id: 107,
    title: "Write unit tests for form validation logic using React Testing Library",
    category: "Testing",
    assignee: "David Kim",
    priority: "Medium",
    status: "Pending",
    dueDate: "2026-12-04",
    description: "Verify error messages display when inputs are blurred with invalid data."
  },
  {
    id: 108,
    title: "Convert PugArch OpsHub dashboard to TypeScript with strict type contracts",
    category: "Training",
    assignee: "Bhushan Bade",
    priority: "High",
    status: "In Progress",
    dueDate: "2026-11-27",
    description: "Demonstrate Day 3 TypeScript migration with typed props, events, and API response models."
  }
];

export const navigationItems: NavigationItem[] = [
  { id: "overview", label: "Overview", icon: "LayoutDashboard", badge: null },
  { id: "tasks", label: "Tasks & Sprints", icon: "CheckSquare", badge: "8" },
  { id: "team", label: "Team Members", icon: "Users", badge: null },
  { id: "analytics", label: "Performance", icon: "BarChart3", badge: null },
  { id: "settings", label: "Project Settings", icon: "Settings", badge: null }
];
