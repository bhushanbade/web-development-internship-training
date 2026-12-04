import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Plus } from 'lucide-react';
import Button from '../components/Common/Button';
import Input from '../components/Common/Input';
import DataTable, { DataTableColumn } from '../components/Common/DataTable';
import SettingsView from '../components/Views/SettingsView';

interface SampleRow {
  id: number;
  name: string;
  role: string;
}

describe('Reusable UI Components (Button, Input, DataTable)', () => {
  describe('Button', () => {
    it('renders children and invokes onClick when enabled', async () => {
      const user = userEvent.setup();
      const handleClick = vi.fn();

      render(
        <Button variant="primary" icon={Plus} onClick={handleClick}>
          Save Task
        </Button>
      );

      const btn = screen.getByRole('button', { name: /save task/i });
      expect(btn).toBeEnabled();
      expect(btn).toHaveClass('btn--primary');

      await user.click(btn);
      expect(handleClick).toHaveBeenCalledTimes(1);
    });

    it('exposes aria-busy and prevents clicks when loading or disabled', async () => {
      const user = userEvent.setup();
      const handleClick = vi.fn();

      render(
        <Button isLoading onClick={handleClick}>
          Submitting
        </Button>
      );

      const btn = screen.getByRole('button', { name: /submitting/i });
      expect(btn).toBeDisabled();
      expect(btn).toHaveAttribute('aria-busy', 'true');

      await user.click(btn);
      expect(handleClick).not.toHaveBeenCalled();
    });
  });

  describe('Input', () => {
    it('associates label, required marker, helper text, and error via ARIA attributes', () => {
      const { rerender } = render(
        <Input
          label="Project Name"
          required
          helperText="Enter a descriptive title"
          value=""
          onChange={() => {}}
        />
      );

      const input = screen.getByLabelText(/project name/i);
      expect(input).toBeRequired();
      expect(input).not.toHaveAttribute('aria-invalid');
      expect(input).toHaveAccessibleDescription('Enter a descriptive title');

      rerender(
        <Input
          label="Project Name"
          required
          error="Project Name is required."
          value=""
          onChange={() => {}}
        />
      );

      expect(input).toHaveAttribute('aria-invalid', 'true');
      expect(screen.getByRole('alert')).toHaveTextContent('Project Name is required.');
    });

    it('renders accessible clear button and calls onClear when clicked', async () => {
      const user = userEvent.setup();
      const handleClear = vi.fn();

      render(
        <Input
          label="Filter"
          value="React"
          onChange={() => {}}
          onClear={handleClear}
        />
      );

      const clearBtn = screen.getByRole('button', { name: /clear filter/i });
      await user.click(clearBtn);
      expect(handleClear).toHaveBeenCalledTimes(1);
    });
  });

  describe('DataTable', () => {
    const columns: DataTableColumn<SampleRow>[] = [
      { key: 'name', header: 'Member', render: (row) => row.name },
      { key: 'role', header: 'Role', render: (row) => row.role }
    ];

    it('renders semantic table caption, columnheaders with scope="col", and data rows', () => {
      const rows: SampleRow[] = [
        { id: 1, name: 'Bhushan Bade', role: 'Intern' },
        { id: 2, name: 'Alex Rivera', role: 'Mentor' }
      ];

      render(
        <DataTable<SampleRow>
          data={rows}
          columns={columns}
          keyExtractor={(item) => item.id}
          caption="Team members list"
        />
      );

      expect(screen.getByRole('table', { name: /team members list/i })).toBeInTheDocument();
      const headers = screen.getAllByRole('columnheader');
      expect(headers).toHaveLength(2);
      expect(headers[0]).toHaveAttribute('scope', 'col');
      expect(screen.getByText('Bhushan Bade')).toBeInTheDocument();
      expect(screen.getByText('Alex Rivera')).toBeInTheDocument();
    });

    it('renders emptyState when data is empty and not loading', () => {
      render(
        <DataTable<SampleRow>
          data={[]}
          columns={columns}
          keyExtractor={(item) => item.id}
          caption="Team members list"
          emptyState={<div>No records available</div>}
        />
      );

      expect(screen.getByText('No records available')).toBeInTheDocument();
    });

    it('marks table aria-busy and displays skeleton rows while loading', () => {
      render(
        <DataTable<SampleRow>
          data={[]}
          columns={columns}
          keyExtractor={(item) => item.id}
          caption="Team members list"
          isLoading
          skeletonRows={
            <tr>
              <td colSpan={2}>Loading row...</td>
            </tr>
          }
        />
      );

      const table = screen.getByRole('table', { name: /team members list/i });
      expect(table).toHaveAttribute('aria-busy', 'true');
      expect(screen.getByText('Loading row...')).toBeInTheDocument();
    });
  });

  describe('SettingsView Component Tree', () => {
    it('renders component hierarchy nodes and toggles tree visibility accessibly', async () => {
      const user = userEvent.setup();
      render(<SettingsView />);

      expect(screen.getByText('App (src/App.tsx)')).toBeInTheDocument();
      expect(screen.getByText('useTasks (src/hooks/useTasks.ts)')).toBeInTheDocument();

      const toggleBtn = screen.getByRole('button', { name: /hide tree/i });
      expect(toggleBtn).toHaveAttribute('aria-expanded', 'true');

      await user.click(toggleBtn);
      expect(screen.queryByText('App (src/App.tsx)')).not.toBeInTheDocument();
      expect(screen.getByRole('button', { name: /show tree/i })).toHaveAttribute('aria-expanded', 'false');
    });
  });
});
