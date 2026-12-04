'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  CheckSquare,
  Users,
  BarChart3,
  Layers,
  Menu,
  X
} from 'lucide-react';

const navLinks = [
  { href: '/', label: 'Overview', icon: LayoutDashboard },
  { href: '/tasks', label: 'Tasks', icon: CheckSquare },
  { href: '/team', label: 'Team', icon: Users },
  { href: '/progress', label: 'Progress', icon: BarChart3 }
];

/**
 * Client Component shell providing shared navigation, active route detection via usePathname,
 * and a responsive mobile drawer while allowing pages and layouts to stay Server Components.
 */
export default function AppShell({ children }: { children: React.ReactNode }): React.JSX.Element {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isRouteActive = (href: string): boolean => {
    if (href === '/') return pathname === '/';
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <div className="shell">
      {mobileOpen && (
        <div
          className="mobile-backdrop"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside className={`sidebar ${mobileOpen ? 'sidebar--open' : ''}`} aria-label="Main sidebar">
        <div className="sidebar__brand">
          <div className="sidebar__brand-left">
            <div className="sidebar__logo">
              <Layers size={20} aria-hidden="true" />
            </div>
            <span className="sidebar__title">PugArch</span>
            <span className="sidebar__badge">Next.js</span>
          </div>
          <button
            type="button"
            className="sidebar__close-mobile"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation menu"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        <nav className="sidebar__nav" aria-label="Primary navigation">
          <span className="sidebar__label">ROUTES</span>
          <ul className="sidebar__menu">
            {navLinks.map((item) => {
              const Icon = item.icon;
              const active = isRouteActive(item.href);

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={`sidebar__link ${active ? 'sidebar__link--active' : ''}`}
                    aria-current={active ? 'page' : undefined}
                    onClick={() => setMobileOpen(false)}
                  >
                    <Icon size={18} aria-hidden="true" />
                    <span>{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="sidebar__footer">
          Day 6 • App Router Multi-Page App
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="topbar__left">
            <button
              type="button"
              className="topbar__menu-btn"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileOpen}
            >
              <Menu size={18} aria-hidden="true" />
            </button>
            <span className="topbar__route-pill">
              Route: <code>{pathname}</code>
            </span>
          </div>

          <div className="topbar__user">
            <div className="topbar__avatar" title="Bhushan Bade">BB</div>
            <span className="topbar__user-name">Bhushan Bade</span>
          </div>
        </header>

        <main className="page-content">{children}</main>
      </div>
    </div>
  );
}
