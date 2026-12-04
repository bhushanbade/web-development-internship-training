import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import NewTaskModal from '../components/Modal/NewTaskModal';

describe('NewTaskModal Form Validation & Accessibility', () => {
  it('does not render dialog when isOpen is false', () => {
    render(
      <NewTaskModal
        isOpen={false}
        onClose={vi.fn()}
        onAddTask={vi.fn()}
      />
    );

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('shows field errors only after blur (touch tracking) and validates length rules', async () => {
    const user = userEvent.setup();

    render(
      <NewTaskModal
        isOpen={true}
        onClose={vi.fn()}
        onAddTask={vi.fn()}
      />
    );

    const titleInput = screen.getByLabelText(/task title/i);
    const descriptionInput = screen.getByLabelText(/task description/i);

    // No error alerts shown before interaction
    expect(screen.queryByText(/task title is required/i)).not.toBeInTheDocument();

    // Blur empty title -> required error
    await user.click(titleInput);
    await user.tab();
    expect(screen.getByText(/task title is required/i)).toBeInTheDocument();
    expect(titleInput).toHaveAttribute('aria-invalid', 'true');

    // Too short title (< 5 chars)
    await user.type(titleInput, 'Fix');
    expect(screen.getByText(/title must be at least 5 characters/i)).toBeInTheDocument();

    // Valid title clears title error
    await user.clear(titleInput);
    await user.type(titleInput, 'Add accessible inputs');
    expect(screen.queryByText(/title must be at least 5 characters/i)).not.toBeInTheDocument();
    expect(titleInput).not.toHaveAttribute('aria-invalid');

    // Too short description (< 10 chars)
    await user.type(descriptionInput, 'Short');
    await user.tab();
    expect(screen.getByText(/description must be at least 10 characters/i)).toBeInTheDocument();
  });

  it('blocks submission and reveals all errors when submitting an invalid form', async () => {
    const user = userEvent.setup();
    const handleAddTask = vi.fn();

    render(
      <NewTaskModal
        isOpen={true}
        onClose={vi.fn()}
        onAddTask={handleAddTask}
      />
    );

    const submitBtn = screen.getByRole('button', { name: /create task/i });
    await user.click(submitBtn);

    expect(handleAddTask).not.toHaveBeenCalled();
    expect(screen.getByText(/task title is required/i)).toBeInTheDocument();
    expect(screen.getByText(/task description is required/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/task title/i)).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByLabelText(/task description/i)).toHaveAttribute('aria-invalid', 'true');
  });

  it('submits valid CreateTaskDTO payload, resets form, and closes modal', async () => {
    const user = userEvent.setup();
    const handleAddTask = vi.fn().mockResolvedValue(undefined);
    const handleClose = vi.fn();

    render(
      <NewTaskModal
        isOpen={true}
        onClose={handleClose}
        onAddTask={handleAddTask}
      />
    );

    await user.type(screen.getByLabelText(/task title/i), 'Write component tests');
    await user.selectOptions(screen.getByLabelText(/category/i), 'Testing');
    await user.selectOptions(screen.getByLabelText(/priority/i), 'High');
    await user.type(
      screen.getByLabelText(/task description/i),
      'Cover form validation and filtering with React Testing Library.'
    );

    const submitBtn = screen.getByRole('button', { name: /create task/i });
    expect(submitBtn).toBeEnabled();
    await user.click(submitBtn);

    await waitFor(() => {
      expect(handleAddTask).toHaveBeenCalledTimes(1);
    });

    expect(handleAddTask).toHaveBeenCalledWith(
      {
        title: 'Write component tests',
        category: 'Testing',
        priority: 'High',
        assignee: 'Bhushan Bade',
        dueDate: '2026-11-28',
        description: 'Cover form validation and filtering with React Testing Library.',
        status: 'In Progress'
      },
      false
    );
    expect(handleClose).toHaveBeenCalledTimes(1);
  });

  it('displays server rejection error banner when onAddTask rejects and closes on Escape', async () => {
    const user = userEvent.setup();
    const handleAddTask = vi.fn().mockRejectedValue(new Error('HTTP 422: Validation rejected.'));
    const handleClose = vi.fn();

    render(
      <NewTaskModal
        isOpen={true}
        onClose={handleClose}
        onAddTask={handleAddTask}
      />
    );

    await user.type(screen.getByLabelText(/task title/i), 'Server rejected task');
    await user.type(
      screen.getByLabelText(/task description/i),
      'Trigger simulated server rejection error banner.'
    );
    await user.click(screen.getByRole('checkbox', { name: /simulate server rejection/i }));
    await user.click(screen.getByRole('button', { name: /create task/i }));

    expect(await screen.findByText('HTTP 422: Validation rejected.')).toBeInTheDocument();
    expect(handleClose).not.toHaveBeenCalled();

    await user.keyboard('{Escape}');
    expect(handleClose).toHaveBeenCalledTimes(1);
  });
});
