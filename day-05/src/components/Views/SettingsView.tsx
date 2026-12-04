import React, { useState } from 'react';
import { Check, Clock, ChevronDown, ChevronRight, GitBranch } from 'lucide-react';
import Badge from '../Common/Badge';
import Button from '../Common/Button';

interface TreeNode {
  name: string;
  role: string;
  badge: string;
  propsOrHooks: string;
  children?: TreeNode[];
}

const componentTreeData: TreeNode = {
  name: 'App (src/App.tsx)',
  role: 'Root Composition Container & View Orchestrator',
  badge: 'Root',
  propsOrHooks: 'Hooks: useState (activeTab, isSidebarCollapsed, filterPeriod, isTaskModalOpen, toast), useTasks()',
  children: [
    {
      name: 'useTasks (src/hooks/useTasks.ts)',
      role: 'Custom Stateful Hook — Async Synchronization & CRUD Facade',
      badge: 'Hook',
      propsOrHooks: 'useEffect + 280ms debounce + AbortController.signal + useCallback handlers'
    },
    {
      name: 'ErrorBoundary (Common/ErrorBoundary.tsx)',
      role: 'React Class Error Boundary — Runtime Render Crash Recovery',
      badge: 'Day 5',
      propsOrHooks: 'getDerivedStateFromError + componentDidCatch + accessible Try Again reset'
    },
    {
      name: 'Sidebar (Navigation/Sidebar.tsx)',
      role: 'Presentational Navigation Drawer (aria-current="page", aria-expanded)',
      badge: 'Day 1',
      propsOrHooks: 'Props: items: NavigationItem[], activeTab: NavigationTab, onSelectTab, isCollapsed'
    },
    {
      name: 'Header (Header/Header.tsx)',
      role: 'Sticky Top Context Bar, Global Controlled Search & Quick CTA',
      badge: 'Day 1',
      propsOrHooks: 'Props: pageTitle, user: UserProfile, searchQuery, onSearchChange, onNewTaskClick'
    },
    {
      name: 'SummaryCard × 4 (SummaryCard/SummaryCard.tsx)',
      role: 'Stateless KPI Metric Tiles (Total, Completed, In Progress, Team Ready)',
      badge: 'Day 1',
      propsOrHooks: 'Props: title, value: string | number, change, changeType: TrendDirection, icon'
    },
    {
      name: 'TaskList (TaskList/TaskList.tsx)',
      role: 'Composite Searchable List View & Finite Async State Switcher',
      badge: 'Days 2–4',
      propsOrHooks: 'Composes: Input, Button, Badge, DataTable<Task>, SkeletonTaskRow, ErrorAlert, EmptyState'
    },
    {
      name: 'Views (TeamView / ProgressView / SettingsView)',
      role: 'Focused Tab Panels (Team Directory, Progress Bar, Training & Component Tree)',
      badge: 'Day 4',
      propsOrHooks: 'Props: members: TeamMember[] | tasks: Task[]'
    },
    {
      name: 'NewTaskModal (Modal/NewTaskModal.tsx)',
      role: 'Accessible Dialog (role="dialog", Escape key listener, Touch-Tracked Validation)',
      badge: 'Days 2–4',
      propsOrHooks: 'Composes: Input, Button; Local State: values, touched, isSubmitting, serverError'
    },
    {
      name: 'Toast (Common/Toast.tsx)',
      role: 'Auto-Dismissing Notification (role="alert", useEffect clearTimeout cleanup)',
      badge: 'Day 2',
      propsOrHooks: 'Props: message, type: ToastType, onClose, duration'
    }
  ]
};

const completedMilestones = [
  { day: 'Day 1', title: 'React Basics', detail: 'Header, sidebar menu, summary cards, and clean components.' },
  { day: 'Day 2', title: 'Forms & Loading States', detail: 'Searchable list, form validation, loading skeletons, errors, and toast alerts.' },
  { day: 'Day 3', title: 'TypeScript Safety', detail: 'Clear data shapes and strict type checks across every component.' },
  { day: 'Day 4', title: 'Reusable UI & Tests', detail: 'Reusable buttons, inputs, tables, accessibility, and automated tests.' },
  { day: 'Day 5', title: 'Front-End Checkpoint', detail: 'Responsive mobile drawer, ErrorBoundary recovery, interactive notifications, and asset cleanup.' },
  { day: 'Day 6', title: 'Next.js App Router', detail: 'Multi-page app inside nextjs-app/ with shared layouts, nested /tasks routes, and dynamic /tasks/[id].' }
];

const upcomingMilestones = [
  { days: 'Day 7', title: 'Next.js Data Fetching — server/client fetch, caching & error boundaries' },
  { days: 'Days 8–12', title: 'Backend & Database — Express APIs, PostgreSQL, login & docs' },
  { days: 'Days 13–17', title: 'Laravel & Angular — MVC APIs and Angular frontend' },
  { days: 'Days 18–20', title: 'Final Capstone — Full-stack connection, polish & presentation' }
];

/**
 * Displays completed milestones (Days 1–4), the interactive Component Tree, and future roadmap (Days 5–20).
 */
export default function SettingsView(): React.JSX.Element {
  const [showTree, setShowTree] = useState<boolean>(true);

  return (
    <section className="tab-pane" aria-label="Training progress and architecture">
      {/* Interactive Component Tree Card */}
      <div className="panel-card">
        <div className="panel-card__header">
          <div className="arch-header-title">
            <GitBranch size={18} className="arch-header-icon" aria-hidden="true" />
            <div>
              <h2 className="panel-card__title">Component Tree &amp; Architecture</h2>
              <p className="section-subtitle">
                Unidirectional React hierarchy, hooks, TypeScript contracts, and reusable primitives
              </p>
            </div>
          </div>
          <Button
            variant="secondary"
            size="small"
            icon={showTree ? ChevronDown : ChevronRight}
            onClick={() => setShowTree((prev) => !prev)}
            aria-expanded={showTree}
          >
            {showTree ? 'Hide Tree' : 'Show Tree'}
          </Button>
        </div>

        {showTree && (
          <div className="arch-tree-container">
            <div className="arch-node arch-node--root">
              <div className="arch-node__top">
                <strong className="arch-node__name">{componentTreeData.name}</strong>
                <Badge variant="info" size="small">{componentTreeData.badge}</Badge>
              </div>
              <p className="arch-node__role">{componentTreeData.role}</p>
              <p className="arch-node__meta">{componentTreeData.propsOrHooks}</p>
            </div>

            <ul className="arch-children" aria-label="Child components and hooks">
              {componentTreeData.children?.map((child) => (
                <li key={child.name} className="arch-child-item">
                  <div className="arch-node">
                    <div className="arch-node__top">
                      <strong className="arch-node__name">{child.name}</strong>
                      <Badge variant="neutral" size="small">{child.badge}</Badge>
                    </div>
                    <p className="arch-node__role">{child.role}</p>
                    <p className="arch-node__meta">{child.propsOrHooks}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Completed Work */}
      <div className="panel-card">
        <div className="panel-card__header">
          <div>
            <h2 className="panel-card__title">Completed Work (Days 1–6)</h2>
            <p className="section-subtitle">Everything active across the Vite &amp; Next.js workspaces</p>
          </div>
          <Badge variant="success" size="small">Up to Day 6</Badge>
        </div>
        <div className="settings-checklist">
          {completedMilestones.map((item) => (
            <div key={item.day} className="checklist-item checklist-item--done">
              <Check className="check-icon" size={18} aria-hidden="true" />
              <div>
                <strong>{item.day} — {item.title}:</strong> {item.detail}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Future Days Note */}
      <div className="panel-card">
        <div className="panel-card__header">
          <div>
            <h2 className="panel-card__title">Future Days Note (Days 7–20)</h2>
            <p className="section-subtitle">Planned modules ready to build when requested next</p>
          </div>
          <Badge variant="neutral" size="small">Upcoming</Badge>
        </div>
        <div className="settings-checklist">
          {upcomingMilestones.map((item) => (
            <div key={item.days} className="checklist-item">
              <Clock className="pending-icon" size={18} aria-hidden="true" />
              <div>
                <strong>{item.days}:</strong> {item.title}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
