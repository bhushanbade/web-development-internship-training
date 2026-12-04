import React, { useState } from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ErrorBoundary from '../components/Common/ErrorBoundary';
import Header from '../components/Header/Header';
import Sidebar from '../components/Navigation/Sidebar';
import { navigationItems } from '../data/mockData';

function ThrowWhenBroken({ broken }: { broken: boolean }): React.JSX.Element {
  if (broken) {
    throw new Error('Simulated render crash');
  }
  return <div>Healthy Workspace</div>;
}

describe('Day 5 Checkpoint: ErrorBoundary, Header & Responsive Sidebar', () => {
  it('catches unexpected render errors in ErrorBoundary and recovers on reset', async () => {
    const user = userEvent.setup();
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const onResetSpy = vi.fn();

    function BoundaryHarness(): React.JSX.Element {
      const [broken, setBroken] = useState<boolean>(true);
      return (
        <ErrorBoundary
          onReset={() => {
            onResetSpy();
            setBroken(false);
          }}
        >
          <ThrowWhenBroken broken={broken} />
        </ErrorBoundary>
      );
    }

    render(<BoundaryHarness />);

    expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong');
    expect(screen.getByText('Simulated render crash')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /try again/i }));

    expect(onResetSpy).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Healthy Workspace')).toBeInTheDocument();
    consoleSpy.mockRestore();
  });

  it('toggles notification popover, closes on Escape, and wires mobile menu trigger in Header', async () => {
    const user = userEvent.setup();
    const onMobileMenuToggle = vi.fn();

    render(
      <Header
        pageTitle="Dashboard"
        onSearchChange={vi.fn()}
        onNewTaskClick={vi.fn()}
        notificationCount={2}
        notifications={['Finish Day 5 polish (High)', 'Review git commit history (Medium)']}
        isMobileMenuOpen={false}
        onMobileMenuToggle={onMobileMenuToggle}
      />
    );

    const bellBtn = screen.getByRole('button', { name: /notifications/i });
    expect(bellBtn).toHaveAttribute('aria-expanded', 'false');

    await user.click(bellBtn);
    expect(bellBtn).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('Active Reminders (2)')).toBeInTheDocument();
    expect(screen.getByText('Finish Day 5 polish (High)')).toBeInTheDocument();

    await user.keyboard('{Escape}');
    expect(bellBtn).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByText('Active Reminders (2)')).not.toBeInTheDocument();

    // Mobile menu button is hidden via CSS media query on desktop viewports
    const menuBtn = screen.getByLabelText(/open navigation menu/i);
    expect(menuBtn).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(menuBtn);
    expect(onMobileMenuToggle).toHaveBeenCalledTimes(1);
  });

  it('applies mobile drawer class and closes drawer when selecting a nav tab', async () => {
    const user = userEvent.setup();
    const onSelectTab = vi.fn();
    const onCloseMobile = vi.fn();

    render(
      <Sidebar
        items={navigationItems}
        activeTab="overview"
        onSelectTab={onSelectTab}
        onToggleCollapse={vi.fn()}
        isMobileOpen={true}
        onCloseMobile={onCloseMobile}
      />
    );

    const aside = screen.getByLabelText(/primary sidebar/i);
    expect(aside).toHaveClass('sidebar--mobile-open');

    await user.click(screen.getByRole('button', { name: /tasks/i }));
    expect(onSelectTab).toHaveBeenCalledWith('tasks');
    expect(onCloseMobile).toHaveBeenCalledTimes(1);
  });
});
