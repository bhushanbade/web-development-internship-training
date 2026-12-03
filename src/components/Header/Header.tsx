import React, { useState, useEffect, useRef } from 'react';
import { Search, Bell, Plus, Menu } from 'lucide-react';
import Button from '../Common/Button';
import { UserProfile } from '../../types';
import './Header.css';

export interface HeaderProps {
  pageTitle?: string;
  pageSubtitle?: string;
  user?: UserProfile;
  searchQuery?: string;
  onSearchChange: (query: string) => void;
  onNewTaskClick: () => void;
  notificationCount?: number;
  notifications?: string[];
  isMobileMenuOpen?: boolean;
  onMobileMenuToggle?: () => void;
}

/**
 * Reusable responsive Header with search, interactive notifications, mobile menu trigger, and user profile.
 */
export default function Header({
  pageTitle = 'Dashboard',
  pageSubtitle = 'Track your daily tasks and team progress',
  user = { name: 'Bhushan Bade', role: 'Full Stack Intern', initials: 'BB' },
  searchQuery = '',
  onSearchChange,
  onNewTaskClick,
  notificationCount = 0,
  notifications = [],
  isMobileMenuOpen = false,
  onMobileMenuToggle
}: HeaderProps): React.JSX.Element {
  const [showNotifications, setShowNotifications] = useState<boolean>(false);
  const notificationRef = useRef<HTMLDivElement>(null);

  // Close notification popover on Escape or outside click
  useEffect(() => {
    if (!showNotifications) return;

    const handleKeyDown = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') setShowNotifications(false);
    };
    const handlePointerDown = (e: MouseEvent): void => {
      if (notificationRef.current && !notificationRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handlePointerDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handlePointerDown);
    };
  }, [showNotifications]);

  return (
    <header className="header">
      {/* Mobile Menu Trigger & Title */}
      <div className="header__left">
        {onMobileMenuToggle && (
          <button
            type="button"
            className="header__menu-btn"
            onClick={onMobileMenuToggle}
            aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={isMobileMenuOpen}
          >
            <Menu size={20} aria-hidden="true" />
          </button>
        )}
        <div className="header__title-section">
          <h1 className="header__title">{pageTitle}</h1>
          <p className="header__subtitle">{pageSubtitle}</p>
        </div>
      </div>

      {/* Action Controls & User Profile */}
      <div className="header__actions">
        <div className="header__search">
          <Search className="header__search-icon" size={17} aria-hidden="true" />
          <input
            type="text"
            className="header__search-input"
            placeholder="Search tasks..."
            value={searchQuery}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => onSearchChange(e.target.value)}
            aria-label="Search tasks and members"
          />
        </div>

        <Button
          variant="primary"
          size="medium"
          icon={Plus}
          onClick={onNewTaskClick}
        >
          New Task
        </Button>

        {/* Interactive Notification Bell */}
        <div className="header__notification-wrapper" ref={notificationRef}>
          <button
            type="button"
            className="header__icon-btn"
            aria-label="Notifications"
            aria-expanded={showNotifications}
            title={`${notificationCount} active tasks`}
            onClick={() => setShowNotifications((prev) => !prev)}
          >
            <Bell size={20} aria-hidden="true" />
            {notificationCount > 0 && (
              <span className="header__notification-dot">{notificationCount}</span>
            )}
          </button>

          {showNotifications && (
            <div className="header__popover" role="region" aria-label="Task notifications">
              <div className="header__popover-title">
                Active Reminders ({notifications.length})
              </div>
              {notifications.length > 0 ? (
                <ul className="header__popover-list">
                  {notifications.slice(0, 4).map((note, idx) => (
                    <li key={idx} className="header__popover-item">
                      {note}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="header__popover-empty">All caught up! No pending reminders.</p>
              )}
            </div>
          )}
        </div>

        {/* User Profile Capsule */}
        <div className="header__user-profile">
          <div className="header__avatar" title={user.name}>
            <span>{user.initials}</span>
            <span className="header__avatar-status" />
          </div>
          <div className="header__user-info">
            <span className="header__user-name">{user.name}</span>
            <span className="header__user-role">{user.role}</span>
          </div>
        </div>
      </div>
    </header>
  );
}
