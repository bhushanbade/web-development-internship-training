import React from 'react';
import { 
  LayoutDashboard, 
  CheckSquare, 
  Users, 
  BarChart3, 
  Settings, 
  Layers,
  ChevronLeft,
  ChevronRight,
  LucideIcon
} from 'lucide-react';
import { NavigationItem, NavigationTab } from '../../types';
import './Sidebar.css';

// Icon registry mapping string icon keys to Lucide icon components
const iconMap: Record<string, LucideIcon> = {
  LayoutDashboard,
  CheckSquare,
  Users,
  BarChart3,
  Settings
};

export interface SidebarProps {
  items?: NavigationItem[];
  activeTab?: NavigationTab;
  onSelectTab: (tabId: NavigationTab) => void;
  isCollapsed?: boolean;
  onToggleCollapse: () => void;
}

/**
 * Reusable Navigation Sidebar component.
 * Demonstrates: Typed NavigationTab union parameters and Record<string, LucideIcon> mappings.
 */
export default function Sidebar({
  items = [],
  activeTab = 'overview',
  onSelectTab,
  isCollapsed = false,
  onToggleCollapse
}: SidebarProps): React.JSX.Element {
  return (
    <aside className={`sidebar ${isCollapsed ? 'sidebar--collapsed' : ''}`}>
      {/* Brand Logo & Name */}
      <div className="sidebar__brand">
        <div className="sidebar__logo-icon">
          <Layers size={22} color="#ffffff" />
        </div>
        {!isCollapsed && (
          <div className="sidebar__brand-text">
            <span className="sidebar__brand-title">PugArch</span>
            <span className="sidebar__brand-badge">OpsHub</span>
          </div>
        )}
      </div>

      {/* Navigation List */}
      <nav className="sidebar__nav" aria-label="Main Navigation">
        <span className="sidebar__section-label">
          {!isCollapsed ? 'MAIN MENU' : '•••'}
        </span>
        <ul className="sidebar__menu">
          {items.map((item) => {
            const IconComponent = iconMap[item.icon] || LayoutDashboard;
            const isActive = activeTab === item.id;

            return (
              <li key={item.id} className="sidebar__menu-item">
                <button
                  type="button"
                  className={`sidebar__link ${isActive ? 'sidebar__link--active' : ''}`}
                  onClick={() => onSelectTab(item.id)}
                  title={isCollapsed ? item.label : undefined}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <IconComponent className="sidebar__link-icon" size={20} aria-hidden="true" />
                  {!isCollapsed && <span className="sidebar__link-label">{item.label}</span>}
                  {!isCollapsed && item.badge && (
                    <span className="sidebar__badge">{item.badge}</span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Collapse Toggle Footer */}
      <div className="sidebar__footer">
        <button
          type="button"
          className="sidebar__toggle-btn"
          onClick={onToggleCollapse}
          aria-expanded={!isCollapsed}
          aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {isCollapsed ? <ChevronRight size={18} aria-hidden="true" /> : <ChevronLeft size={18} aria-hidden="true" />}
          {!isCollapsed && <span>Collapse Sidebar</span>}
        </button>
      </div>
    </aside>
  );
}
