import React, { useState, useEffect, useCallback } from 'react';
import { 
  CheckSquare, 
  CheckCircle2, 
  Layers, 
  Users, 
  Filter, 
  Check, 
  Clock, 
  RotateCcw,
  ShieldCheck 
} from 'lucide-react';

// Subcomponents
import Sidebar from './components/Navigation/Sidebar';
import Header from './components/Header/Header';
import SummaryCard from './components/SummaryCard/SummaryCard';
import TaskList from './components/TaskList/TaskList';
import NewTaskModal from './components/Modal/NewTaskModal';
import Button from './components/Common/Button';
import Badge from './components/Common/Badge';
import Toast from './components/Common/Toast';

// API Service & Types
import { fetchTasks, createTask, updateTaskStatus, deleteTask } from './services/api';
import { initialStats, navigationItems } from './data/mockData';
import { 
  Task, 
  TaskStatus, 
  CreateTaskDTO, 
  NavigationTab, 
  TimeframePeriod, 
  ToastState,
  TeamMember 
} from './types';
import './App.css';

/**
 * App Component — PugArch OpsHub Controller (Day 3 TypeScript Migration).
 * 
 * Demonstrates:
 * 1. Strict Typing of State & Props across the entire application.
 * 2. Typed Async API Operations: Promises, AbortSignals, and error handling.
 * 3. Union & Literal Types: NavigationTab, TimeframePeriod, TaskStatus.
 * 4. TypeScript-powered Event Handlers: FormEvents, ChangeEvents, and MouseEvents.
 */
function App(): React.JSX.Element {
  // 1. Navigation State
  const [activeTab, setActiveTab] = useState<NavigationTab>('overview');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(false);

  // 2. Metrics Timeframe Filter (Typed Literal Union)
  const [filterPeriod, setFilterPeriod] = useState<TimeframePeriod>('today');

  // 3. Search & Multi-criteria Filter State
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  // 4. API Asynchronous State (Typed Task Models)
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<Error | null>(null);
  const [refreshKey, setRefreshKey] = useState<number>(0);

  // 5. Mentor Testing Controls State
  const [simulateApiError, setSimulateApiError] = useState<boolean>(false);
  const [slowNetwork, setSlowNetwork] = useState<boolean>(false);

  // 6. Modal & Toast Notifications
  const [isTaskModalOpen, setIsTaskModalOpen] = useState<boolean>(false);
  const [toast, setToast] = useState<ToastState>({ message: '', type: 'success' });

  // 7. Core useEffect: Asynchronous Data Synchronization with AbortController
  useEffect(() => {
    const controller = new AbortController();

    const debounceTimer = setTimeout(() => {
      setIsLoading(true);
      setError(null);

      fetchTasks({
        search: searchQuery,
        status: statusFilter,
        priority: priorityFilter,
        category: categoryFilter,
        delayMs: slowNetwork ? 1500 : 500,
        simulateError: simulateApiError,
        signal: controller.signal
      })
        .then((res) => {
          setTasks(res.data);
          setIsLoading(false);
        })
        .catch((err: unknown) => {
          if (err instanceof DOMException && err.name === 'AbortError') {
            return;
          }
          if (err instanceof Error) {
            setError(err);
          } else {
            setError(new Error('An unknown error occurred while fetching tasks.'));
          }
          setIsLoading(false);
        });
    }, 280);

    return () => {
      clearTimeout(debounceTimer);
      controller.abort();
    };
  }, [searchQuery, statusFilter, priorityFilter, categoryFilter, slowNetwork, simulateApiError, refreshKey]);

  // Derived Metrics for KPI Summary Cards
  const completedCount: number = tasks.filter((t) => t.status?.toLowerCase() === 'completed').length;
  const inProgressCount: number = tasks.filter((t) => t.status?.toLowerCase() === 'in progress').length;
  const currentPeriodStats = initialStats[filterPeriod];

  // Action Handlers
  const handleRetry = useCallback((): void => {
    setSimulateApiError(false);
    setRefreshKey((prev) => prev + 1);
  }, []);

  const handleResetFilters = useCallback((): void => {
    setSearchQuery('');
    setStatusFilter('all');
    setPriorityFilter('all');
    setCategoryFilter('all');
  }, []);

  const handleToggleTaskStatus = async (taskId: number, newStatus: TaskStatus): Promise<void> => {
    try {
      const updated = await updateTaskStatus(taskId, newStatus);
      setTasks((prev) => prev.map((t) => (t.id === taskId ? updated : t)));
      setToast({
        message: `Task status updated to "${newStatus}"!`,
        type: 'success'
      });
    } catch {
      setToast({
        message: 'Failed to update task status.',
        type: 'error'
      });
    }
  };

  const handleDeleteTask = async (taskId: number): Promise<void> => {
    try {
      await deleteTask(taskId);
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
      setToast({
        message: 'Task removed from sprint database.',
        type: 'info'
      });
    } catch {
      setToast({
        message: 'Failed to delete task.',
        type: 'error'
      });
    }
  };

  const handleAddNewTask = async (
    taskData: CreateTaskDTO, 
    shouldSimulateServerError: boolean
  ): Promise<void> => {
    const created = await createTask(taskData, {
      simulateError: shouldSimulateServerError
    });
    setTasks((prev) => [created, ...prev]);
    setToast({
      message: `Task "${created.title}" successfully created via API POST!`,
      type: 'success'
    });
  };

  const teamMembers: TeamMember[] = [
    { name: 'Bhushan Bade', role: 'Full Stack Intern', focus: 'TypeScript, React Architecture, APIs', avatar: 'BB' },
    { name: 'Alex Rivera', role: 'Frontend Engineer', focus: 'UI Systems & Accessibility', avatar: 'AR' },
    { name: 'Sarah Chen', role: 'Backend Engineer', focus: 'Express, PostgreSQL, Laravel', avatar: 'SC' },
    { name: 'David Kim', role: 'DevOps & QA', focus: 'CI/CD, Testing Library', avatar: 'DK' },
  ];

  return (
    <div className="app-layout">
      {/* 1. Reusable Navigation Sidebar */}
      <Sidebar
        items={navigationItems}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
      />

      <div className="app-main-wrapper">
        {/* 2. Reusable Header */}
        <Header
          pageTitle={
            activeTab === 'overview'
              ? 'Executive Dashboard & TypeScript Explorer'
              : activeTab === 'tasks'
                ? 'Task & Sprint Management (Typed Models)'
                : activeTab === 'team'
                  ? 'Team Directory'
                  : activeTab === 'analytics'
                    ? 'Velocity & Performance'
                    : 'Settings & Environment'
          }
          pageSubtitle="PugArch Web Development Intern Capstone — Day 4: Reusable UI & Front-End Testing"
          user={{ name: 'Bhushan Bade', role: 'Full Stack Intern', initials: 'BB' }}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onNewTaskClick={() => setIsTaskModalOpen(true)}
          notificationCount={tasks.length}
        />

        {/* 3. Main Dashboard Content Area */}
        <main className="app-content">
          {/* Day 4 Concept Showcase Banner */}
          <section className="learning-banner">
            <div className="learning-banner__content">
              <div className="learning-banner__tag">
                <ShieldCheck size={15} aria-hidden="true" />
                <span>Day 4 Milestones Accomplished</span>
              </div>
              <h2 className="learning-banner__title">
                Reusable UI Primitives, Accessibility & Front-End Testing
              </h2>
              <p className="learning-banner__desc">
                Extracted reusable <code>Button</code>, <code>Input</code>, and generic <code>DataTable</code> components 
                with WAI-ARIA attributes, keyboard navigation, screen-reader live regions, and automated unit/integration 
                tests for form validation and list filtering via Vitest &amp; React Testing Library.
              </p>
            </div>
            <div className="learning-banner__badges">
              <Badge variant="info">Reusable UI Set</Badge>
              <Badge variant="success">WAI-ARIA Accessible</Badge>
              <Badge variant="warning">Testing Library</Badge>
              <Badge variant="neutral">Strict TypeScript</Badge>
            </div>
          </section>

          {/* Timeframe Filter Bar */}
          <section className="filter-toolbar">
            <div className="filter-toolbar__left">
              <span className="filter-toolbar__label">
                <Filter size={15} />
                <span>Summary Timeframe:</span>
              </span>
              <div className="filter-toolbar__buttons">
                {(['today', 'week', 'month'] as TimeframePeriod[]).map((period) => (
                  <button
                    key={period}
                    type="button"
                    className={`filter-btn ${filterPeriod === period ? 'filter-btn--active' : ''}`}
                    onClick={() => setFilterPeriod(period)}
                  >
                    {period.charAt(0).toUpperCase() + period.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            <div className="filter-toolbar__right">
              <span className="filter-toolbar__timestamp">
                <Clock size={14} />
                <span>
                  {isLoading ? 'Syncing typed API...' : `TypeScript Mode Active • ${tasks.length} typed records`}
                </span>
              </span>
            </div>
          </section>

          {/* 4. Reusable Summary Cards Grid */}
          <section className="summary-cards-grid">
            <SummaryCard
              title="Active API Tasks"
              value={filterPeriod === 'today' ? tasks.length : currentPeriodStats.totalTasks}
              change={currentPeriodStats.trends.totalTasks}
              changeType="positive"
              icon={CheckSquare}
              accentColor="#2563eb"
              trendLabel="typed Task[] records"
            />

            <SummaryCard
              title="Completed Tasks"
              value={filterPeriod === 'today' ? completedCount : currentPeriodStats.completedTasks}
              change={currentPeriodStats.trends.completedTasks}
              changeType="positive"
              icon={CheckCircle2}
              accentColor="#059669"
              trendLabel="verified done"
            />

            <SummaryCard
              title="Active Sprints"
              value={currentPeriodStats.activeProjects}
              change={currentPeriodStats.trends.activeProjects}
              changeType="neutral"
              icon={Layers}
              accentColor="#7c3aed"
              trendLabel="in progress"
            />

            <SummaryCard
              title="Team Velocity"
              value={currentPeriodStats.teamAvailability}
              change={currentPeriodStats.trends.teamAvailability}
              changeType="positive"
              icon={Users}
              accentColor="#d97706"
              trendLabel="capacity rating"
            />
          </section>

          {/* Tab Specific Views */}
          {activeTab === 'overview' && (
            <div className="dashboard-grid">
              {/* Left Column: Searchable API Task List */}
              <div className="dashboard-grid__left">
                <div className="section-header">
                  <div>
                    <h3 className="section-title">Sprint Explorer & TypeScript Data View</h3>
                    <p className="section-subtitle">
                      Fully typed component tree with strict props, events, and API response contracts
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <Button 
                      variant="secondary" 
                      size="small" 
                      icon={RotateCcw} 
                      onClick={handleRetry}
                      disabled={isLoading}
                    >
                      Refresh API
                    </Button>
                    <Button 
                      variant="primary" 
                      size="small" 
                      onClick={() => setIsTaskModalOpen(true)}
                    >
                      + Add Task
                    </Button>
                  </div>
                </div>

                <TaskList
                  tasks={tasks}
                  isLoading={isLoading}
                  error={error}
                  onRetry={handleRetry}
                  onToggleStatus={handleToggleTaskStatus}
                  onDeleteTask={handleDeleteTask}
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                  statusFilter={statusFilter}
                  onStatusFilterChange={setStatusFilter}
                  priorityFilter={priorityFilter}
                  onPriorityFilterChange={setPriorityFilter}
                  categoryFilter={categoryFilter}
                  onCategoryFilterChange={setCategoryFilter}
                  onResetFilters={handleResetFilters}
                  onOpenCreateModal={() => setIsTaskModalOpen(true)}
                  simulateError={simulateApiError}
                  onToggleSimulateError={setSimulateApiError}
                  slowNetwork={slowNetwork}
                  onToggleSlowNetwork={setSlowNetwork}
                />
              </div>

              {/* Right Column: Day 3 TypeScript Type Inspector & Team Card */}
              <aside className="dashboard-grid__right">
                {/* Type Safety Inspector Panel */}
                <div className="panel-card">
                  <div className="panel-card__header">
                    <h4 className="panel-card__title">TypeScript Type Contracts</h4>
                    <Badge variant="success" size="small">Compile-Safe</Badge>
                  </div>
                  <div className="panel-card__body">
                    <pre className="tree-preview">
{`// Core Domain Contracts:
interface Task {
  id: number;
  title: string;
  category: TaskCategory;
  assignee: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: string;
}

type TaskStatus = 
  | 'In Progress' 
  | 'Completed' 
  | 'Pending';`}
                    </pre>
                    <p className="tree-description">
                      TypeScript eliminates runtime prop typos, guarantees exhaustive checks on union literals, and verifies API payload structures at compile time.
                    </p>
                  </div>
                </div>

                {/* Team Directory Card */}
                <div className="panel-card">
                  <div className="panel-card__header">
                    <h4 className="panel-card__title">Team Directory</h4>
                    <span className="panel-card__meta">4 Active</span>
                  </div>
                  <ul className="team-roster">
                    <li className="team-roster__item">
                      <div className="team-roster__avatar">BB</div>
                      <div className="team-roster__info">
                        <span className="team-roster__name">Bhushan Bade</span>
                        <span className="team-roster__role">Full Stack Intern</span>
                      </div>
                      <Badge variant="success" size="small">Lead</Badge>
                    </li>
                    <li className="team-roster__item">
                      <div className="team-roster__avatar" style={{ background: '#059669' }}>AR</div>
                      <div className="team-roster__info">
                        <span className="team-roster__name">Alex Rivera</span>
                        <span className="team-roster__role">Frontend Engineer</span>
                      </div>
                      <Badge variant="neutral" size="small">Active</Badge>
                    </li>
                    <li className="team-roster__item">
                      <div className="team-roster__avatar" style={{ background: '#7c3aed' }}>SC</div>
                      <div className="team-roster__info">
                        <span className="team-roster__name">Sarah Chen</span>
                        <span className="team-roster__role">Backend Specialist</span>
                      </div>
                      <Badge variant="neutral" size="small">Active</Badge>
                    </li>
                  </ul>
                </div>
              </aside>
            </div>
          )}

          {activeTab === 'tasks' && (
            <div className="tab-pane">
              <div className="section-header">
                <div>
                  <h3 className="section-title">All Project Tasks (TypeScript Mode)</h3>
                  <p className="section-subtitle">Real-time searchable list view with typed filters and status controls</p>
                </div>
                <Button 
                  variant="primary" 
                  size="medium" 
                  onClick={() => setIsTaskModalOpen(true)}
                >
                  + Create New Task
                </Button>
              </div>
              <TaskList
                tasks={tasks}
                isLoading={isLoading}
                error={error}
                onRetry={handleRetry}
                onToggleStatus={handleToggleTaskStatus}
                onDeleteTask={handleDeleteTask}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                statusFilter={statusFilter}
                onStatusFilterChange={setStatusFilter}
                priorityFilter={priorityFilter}
                onPriorityFilterChange={setPriorityFilter}
                categoryFilter={categoryFilter}
                onCategoryFilterChange={setCategoryFilter}
                onResetFilters={handleResetFilters}
                onOpenCreateModal={() => setIsTaskModalOpen(true)}
                simulateError={simulateApiError}
                onToggleSimulateError={setSimulateApiError}
                slowNetwork={slowNetwork}
                onToggleSlowNetwork={setSlowNetwork}
              />
            </div>
          )}

          {activeTab === 'team' && (
            <div className="tab-pane">
              <div className="section-header">
                <div>
                  <h3 className="section-title">Engineering Team Directory</h3>
                  <p className="section-subtitle">Sprint contributors and module owners (typed TeamMember[])</p>
                </div>
              </div>
              <div className="team-grid">
                {teamMembers.map((member) => (
                  <div key={member.name} className="team-card">
                    <div className="team-card__avatar">{member.avatar}</div>
                    <h4 className="team-card__name">{member.name}</h4>
                    <span className="team-card__role">{member.role}</span>
                    <p className="team-card__focus">{member.focus}</p>
                    <Badge variant="info" size="small">Available</Badge>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'analytics' && (
            <div className="tab-pane">
              <div className="panel-card">
                <div className="panel-card__header">
                  <h4 className="panel-card__title">Sprint Performance Overview (Typed Metrics)</h4>
                  <Badge variant="success">99% Type Safe</Badge>
                </div>
                <div className="analytics-summary">
                  <div className="analytics-metric">
                    <span className="metric-val">{completedCount}</span>
                    <span className="metric-lbl">Completed Tasks</span>
                  </div>
                  <div className="analytics-metric">
                    <span className="metric-val">{inProgressCount}</span>
                    <span className="metric-lbl">In Progress</span>
                  </div>
                  <div className="analytics-metric">
                    <span className="metric-val">
                      {tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0}%
                    </span>
                    <span className="metric-lbl">Current Completion Rate</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="tab-pane">
              <div className="panel-card">
                <div className="panel-card__header">
                  <h4 className="panel-card__title">20-Day Curriculum Progress Checklist</h4>
                </div>
                <div className="settings-checklist">
                  <div className="checklist-item checklist-item--done">
                    <Check className="check-icon" size={18} />
                    <div>
                      <strong>Day 1 Goal (Completed):</strong> React foundations, reusable Header, Navigation, and Summary Cards.
                    </div>
                  </div>
                  <div className="checklist-item checklist-item--done">
                    <Check className="check-icon" size={18} />
                    <div>
                      <strong>Day 2 Goal (Completed):</strong> Controlled forms, validation, useEffect cleanup with AbortController, and the 4 UI states.
                    </div>
                  </div>
                  <div className="checklist-item checklist-item--done">
                    <Check className="check-icon" size={18} />
                    <div>
                      <strong>Day 3 Goal (Completed):</strong> TypeScript Essentials: primitive/union types, interfaces, typed props/events, and strict compiler contracts.
                    </div>
                  </div>
                  <div className="checklist-item checklist-item--done">
                    <Check className="check-icon" size={18} aria-hidden="true" />
                    <div>
                      <strong>Day 4 Goal (Completed):</strong> Reusable Button, Input, and DataTable components, WAI-ARIA accessibility, and automated tests for form validation and list filtering.
                    </div>
                  </div>
                  <div className="checklist-item">
                    <Clock className="pending-icon" size={18} aria-hidden="true" />
                    <div>
                      <strong>Day 5 Upcoming:</strong> Front-end checkpoint: folder structure, error states, responsive polish, and mentor demo.
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* 5. Controlled Modal for Adding Tasks (Typed CreateTaskDTO) */}
      <NewTaskModal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        onAddTask={handleAddNewTask}
      />

      {/* 6. Success Toast Notification */}
      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: '', type: 'success' })}
      />
    </div>
  );
}

export default App;
