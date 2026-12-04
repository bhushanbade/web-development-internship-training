import React, { useState } from 'react';
import {
  CheckSquare,
  CheckCircle2,
  Clock,
  Users,
  Filter,
  RotateCcw
} from 'lucide-react';

// Reusable UI Components
import Sidebar from './components/Navigation/Sidebar';
import Header from './components/Header/Header';
import SummaryCard from './components/SummaryCard/SummaryCard';
import TaskList from './components/TaskList/TaskList';
import NewTaskModal from './components/Modal/NewTaskModal';
import Button from './components/Common/Button';
import Toast from './components/Common/Toast';
import ErrorBoundary from './components/Common/ErrorBoundary';

// Page Views
import TeamView from './components/Views/TeamView';
import ProgressView from './components/Views/ProgressView';
import SettingsView from './components/Views/SettingsView';

// Custom Hook & Data
import { useTasks } from './hooks/useTasks';
import { initialStats, navigationItems } from './data/mockData';
import {
  TaskStatus,
  CreateTaskDTO,
  NavigationTab,
  TimeframePeriod,
  ToastState,
  TeamMember
} from './types';
import './App.css';

const PAGE_META: Record<NavigationTab, { title: string; subtitle: string }> = {
  overview: { title: 'Dashboard', subtitle: 'Track your daily tasks and team progress' },
  tasks: { title: 'All Tasks', subtitle: 'Search, filter, update, or add tasks' },
  team: { title: 'Team', subtitle: 'People collaborating on this project' },
  analytics: { title: 'Progress', subtitle: 'See how much work is done and what is next' },
  settings: { title: 'Settings', subtitle: 'Training milestones (Days 1–5) and component tree' }
};

const TEAM_MEMBERS: TeamMember[] = [
  { name: 'Bhushan Bade', role: 'Full Stack Intern', focus: 'React, TypeScript & UI Systems', avatar: 'BB' },
  { name: 'Alex Rivera', role: 'Frontend Engineer', focus: 'Components & Accessibility', avatar: 'AR' },
  { name: 'Sarah Chen', role: 'Backend Engineer', focus: 'APIs, PostgreSQL & Architecture', avatar: 'SC' },
  { name: 'David Kim', role: 'QA & DevOps', focus: 'Automated Testing & Builds', avatar: 'DK' }
];

/**
 * Root App Component — Clean, responsive layout connecting Sidebar, Header, and active view.
 */
function App(): React.JSX.Element {
  const [activeTab, setActiveTab] = useState<NavigationTab>('overview');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);
  const [filterPeriod, setFilterPeriod] = useState<TimeframePeriod>('today');
  const [isTaskModalOpen, setIsTaskModalOpen] = useState<boolean>(false);
  const [toast, setToast] = useState<ToastState>({ message: '', type: 'success' });

  const {
    tasks,
    isLoading,
    error,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    priorityFilter,
    setPriorityFilter,
    categoryFilter,
    setCategoryFilter,
    slowNetwork,
    setSlowNetwork,
    simulateError,
    setSimulateError,
    retry,
    resetFilters,
    addTask,
    toggleTaskStatus,
    removeTask
  } = useTasks();

  const completedCount = tasks.filter((t) => t.status === 'Completed').length;
  const inProgressCount = tasks.filter((t) => t.status === 'In Progress').length;
  const activeReminders = tasks
    .filter((t) => t.status !== 'Completed')
    .map((t) => `${t.title} (${t.priority})`);

  const currentStats = initialStats[filterPeriod];
  const currentMeta = PAGE_META[activeTab];

  const handleToggleStatus = async (taskId: number, nextStatus: TaskStatus): Promise<void> => {
    try {
      await toggleTaskStatus(taskId, nextStatus);
      setToast({ message: `Marked task as "${nextStatus}".`, type: 'success' });
    } catch {
      setToast({ message: 'Could not update task status.', type: 'error' });
    }
  };

  const handleDeleteTask = async (taskId: number): Promise<void> => {
    try {
      await removeTask(taskId);
      setToast({ message: 'Task removed.', type: 'info' });
    } catch {
      setToast({ message: 'Could not remove task.', type: 'error' });
    }
  };

  const handleAddTask = async (taskData: CreateTaskDTO, shouldFail: boolean): Promise<void> => {
    const created = await addTask(taskData, shouldFail);
    setToast({ message: `Added "${created.title}".`, type: 'success' });
  };

  const taskBoard = (
    <TaskList
      tasks={tasks}
      isLoading={isLoading}
      error={error}
      onRetry={retry}
      onToggleStatus={handleToggleStatus}
      onDeleteTask={handleDeleteTask}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      statusFilter={statusFilter}
      onStatusFilterChange={setStatusFilter}
      priorityFilter={priorityFilter}
      onPriorityFilterChange={setPriorityFilter}
      categoryFilter={categoryFilter}
      onCategoryFilterChange={setCategoryFilter}
      onResetFilters={resetFilters}
      onOpenCreateModal={() => setIsTaskModalOpen(true)}
      simulateError={simulateError}
      onToggleSimulateError={setSimulateError}
      slowNetwork={slowNetwork}
      onToggleSlowNetwork={setSlowNetwork}
    />
  );

  return (
    <div className="app-layout">
      {isMobileMenuOpen && (
        <div
          className="mobile-backdrop"
          onClick={() => setIsMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      <Sidebar
        items={navigationItems}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        isMobileOpen={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
      />

      <div className="app-main-wrapper">
        <Header
          pageTitle={currentMeta.title}
          pageSubtitle={currentMeta.subtitle}
          user={{ name: 'Bhushan Bade', role: 'Full Stack Intern', initials: 'BB' }}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onNewTaskClick={() => setIsTaskModalOpen(true)}
          notificationCount={activeReminders.length}
          notifications={activeReminders}
          isMobileMenuOpen={isMobileMenuOpen}
          onMobileMenuToggle={() => setIsMobileMenuOpen((prev) => !prev)}
        />

        <main className="app-content">
          <ErrorBoundary onReset={retry}>
            {activeTab === 'overview' && (
              <>
                <div className="filter-toolbar">
                  <div className="filter-toolbar__left">
                    <span className="filter-toolbar__label">
                      <Filter size={14} aria-hidden="true" />
                      <span>View:</span>
                    </span>
                    <div className="filter-toolbar__buttons">
                      {(['today', 'week', 'month'] as TimeframePeriod[]).map((period) => (
                        <button
                          key={period}
                          type="button"
                          className={`filter-btn ${filterPeriod === period ? 'filter-btn--active' : ''}`}
                          onClick={() => setFilterPeriod(period)}
                        >
                          {period === 'today' ? 'Today' : period === 'week' ? 'This Week' : 'This Month'}
                        </button>
                      ))}
                    </div>
                  </div>

                  <span className="filter-toolbar__timestamp">
                    <Clock size={14} aria-hidden="true" />
                    <span>{isLoading ? 'Loading tasks...' : `${tasks.length} tasks shown`}</span>
                  </span>
                </div>

                <section className="summary-cards-grid" aria-label="Key numbers">
                  <SummaryCard
                    title="Total Tasks"
                    value={filterPeriod === 'today' ? tasks.length : currentStats.totalTasks}
                    change={currentStats.trends.totalTasks}
                    changeType="positive"
                    icon={CheckSquare}
                    accentColor="#2563eb"
                    trendLabel="on your list"
                  />
                  <SummaryCard
                    title="Completed"
                    value={filterPeriod === 'today' ? completedCount : currentStats.completedTasks}
                    change={currentStats.trends.completedTasks}
                    changeType="positive"
                    icon={CheckCircle2}
                    accentColor="#059669"
                    trendLabel="finished"
                  />
                  <SummaryCard
                    title="In Progress"
                    value={filterPeriod === 'today' ? inProgressCount : currentStats.activeProjects}
                    change={currentStats.trends.activeProjects}
                    changeType="neutral"
                    icon={Clock}
                    accentColor="#7c3aed"
                    trendLabel="active right now"
                  />
                  <SummaryCard
                    title="Team Ready"
                    value={currentStats.teamAvailability}
                    change={currentStats.trends.teamAvailability}
                    changeType="positive"
                    icon={Users}
                    accentColor="#d97706"
                    trendLabel="availability"
                  />
                </section>

                <section className="tab-pane" aria-label="Task list">
                  <div className="section-header">
                    <div>
                      <h2 className="section-title">Tasks</h2>
                      <p className="section-subtitle">Search, filter, mark complete, or add a new task</p>
                    </div>
                    <div className="section-actions">
                      <Button
                        variant="secondary"
                        size="small"
                        icon={RotateCcw}
                        onClick={retry}
                        disabled={isLoading}
                      >
                        Refresh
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
                  {taskBoard}
                </section>
              </>
            )}

            {activeTab === 'tasks' && (
              <section className="tab-pane" aria-label="All tasks">
                <div className="section-header">
                  <div>
                    <h2 className="section-title">Task Board</h2>
                    <p className="section-subtitle">Manage all tasks across your workspace</p>
                  </div>
                  <Button
                    variant="primary"
                    size="medium"
                    onClick={() => setIsTaskModalOpen(true)}
                  >
                    + New Task
                  </Button>
                </div>
                {taskBoard}
              </section>
            )}

            {activeTab === 'team' && <TeamView members={TEAM_MEMBERS} />}

            {activeTab === 'analytics' && <ProgressView tasks={tasks} />}

            {activeTab === 'settings' && <SettingsView />}
          </ErrorBoundary>
        </main>
      </div>

      <NewTaskModal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        onAddTask={handleAddTask}
      />

      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: '', type: 'success' })}
      />
    </div>
  );
}

export default App;
