import React, { useState, useId, useEffect } from 'react';
import { X, PlusCircle, AlertCircle, Loader2, Bug } from 'lucide-react';
import Button from '../Common/Button';
import Input from '../Common/Input';
import { 
  CreateTaskDTO, 
  TaskFormValues, 
  TaskFormErrors, 
  TaskFormTouched, 
  TaskCategory, 
  TaskPriority 
} from '../../types';
import './NewTaskModal.css';

export interface NewTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddTask: (taskData: CreateTaskDTO, shouldSimulateServerError: boolean) => Promise<void> | void;
}

/**
 * NewTaskModal Component — Reusable UI & Accessible Form Validation (Day 4).
 * 
 * Demonstrates:
 * 1. Composition with reusable Input and Button components.
 * 2. Accessible form controls (labels, required markers, aria-invalid, aria-describedby, Escape key).
 * 3. Touch-tracked client validation and async submission error handling.
 */
export default function NewTaskModal({ 
  isOpen, 
  onClose, 
  onAddTask 
}: NewTaskModalProps): React.JSX.Element | null {
  const formId = useId();

  // 1. Multi-field Form Values State
  const [values, setValues] = useState<TaskFormValues>(() => ({
    title: '',
    category: 'Frontend',
    priority: 'Medium',
    assignee: 'Bhushan Bade',
    dueDate: '2026-11-28',
    description: ''
  }));

  // 2. Touched Fields State
  const [touched, setTouched] = useState<TaskFormTouched>({});

  // 3. Asynchronous Submission & Error State
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [serverError, setServerError] = useState<string>('');
  const [simulateServerError, setSimulateServerError] = useState<boolean>(false);

  // Close modal with Escape key for keyboard accessibility
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent): void => {
      if (e.key === 'Escape' && !isSubmitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen) return null;

  // Validation Logic (Pure function returning TaskFormErrors)
  const validate = (formValues: TaskFormValues): TaskFormErrors => {
    const errs: TaskFormErrors = {};

    if (!formValues.title.trim()) {
      errs.title = 'Task title is required.';
    } else if (formValues.title.trim().length < 5) {
      errs.title = 'Title must be at least 5 characters.';
    } else if (formValues.title.trim().length > 100) {
      errs.title = 'Title cannot exceed 100 characters.';
    }

    if (!formValues.assignee.trim()) {
      errs.assignee = 'Assignee name is required.';
    } else if (formValues.assignee.trim().length < 2) {
      errs.assignee = 'Assignee name must be at least 2 characters.';
    }

    if (!formValues.dueDate) {
      errs.dueDate = 'Due date is required.';
    }

    if (!formValues.description.trim()) {
      errs.description = 'Task description is required.';
    } else if (formValues.description.trim().length < 10) {
      errs.description = `Description must be at least 10 characters (currently ${formValues.description.trim().length}).`;
    }

    return errs;
  };

  const errors: TaskFormErrors = validate(values);
  const isValid: boolean = Object.keys(errors).length === 0;

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ): void => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (serverError) setServerError('');
  };

  const handleBlur = (
    e: React.FocusEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ): void => {
    const { name } = e.target as { name: keyof TaskFormValues };
    setTouched((prev) => ({ ...prev, [name]: true }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();

    setTouched({
      title: true,
      category: true,
      priority: true,
      assignee: true,
      dueDate: true,
      description: true
    });

    if (!isValid) return;

    setIsSubmitting(true);
    setServerError('');

    try {
      const payload: CreateTaskDTO = {
        title: values.title.trim(),
        category: values.category as TaskCategory,
        priority: values.priority as TaskPriority,
        assignee: values.assignee.trim(),
        dueDate: values.dueDate,
        description: values.description.trim(),
        status: 'In Progress'
      };

      await onAddTask(payload, simulateServerError);

      setValues({
        title: '',
        category: 'Frontend',
        priority: 'Medium',
        assignee: 'Bhushan Bade',
        dueDate: '2026-11-28',
        description: ''
      });
      setTouched({});
      onClose();
    } catch (err: unknown) {
      if (err instanceof Error) {
        setServerError(err.message);
      } else {
        setServerError('Failed to submit task to API.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const descriptionError = touched.description ? errors.description : undefined;
  const descriptionErrorId = `${formId}-description-error`;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content"
        onClick={(e: React.MouseEvent) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${formId}-modal-title`}
      >
        <div className="modal-header">
          <div className="modal-header__title-group">
            <PlusCircle className="modal-header__icon" size={22} aria-hidden="true" />
            <div>
              <h3 id={`${formId}-modal-title`} className="modal-title">
                Create Sprint Task
              </h3>
              <span className="modal-subtitle">Accessible Form with Validation & Touch Tracking</span>
            </div>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close dialog"
            disabled={isSubmitting}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form" noValidate>
          {serverError && (
            <div className="modal-error-banner" role="alert">
              <AlertCircle size={18} aria-hidden="true" />
              <span>{serverError}</span>
            </div>
          )}

          {/* Reusable Input: Title Field */}
          <Input
            id={`${formId}-title`}
            name="title"
            type="text"
            label="Task Title"
            required
            placeholder="e.g., Integrate PostgreSQL connection pooling"
            value={values.title}
            onChange={handleChange}
            onBlur={handleBlur}
            error={touched.title ? errors.title : undefined}
            isValidIndicator={Boolean(touched.title && !errors.title)}
            disabled={isSubmitting}
            autoFocus
          />

          {/* Category & Priority Grid */}
          <div className="form-row">
            <div className="form-group">
              <label htmlFor={`${formId}-category`} className="form-label">
                Category <span className="form-required" aria-hidden="true">*</span>
              </label>
              <select
                id={`${formId}-category`}
                name="category"
                className="form-select"
                value={values.category}
                onChange={handleChange}
                disabled={isSubmitting}
              >
                <option value="Frontend">Frontend (React)</option>
                <option value="Backend">Backend (Node/Express)</option>
                <option value="Database">Database (Postgres)</option>
                <option value="Architecture">Architecture</option>
                <option value="Testing">Testing & QA</option>
                <option value="Training">Intern Training</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor={`${formId}-priority`} className="form-label">
                Priority <span className="form-required" aria-hidden="true">*</span>
              </label>
              <select
                id={`${formId}-priority`}
                name="priority"
                className="form-select"
                value={values.priority}
                onChange={handleChange}
                disabled={isSubmitting}
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>
          </div>

          {/* Reusable Inputs: Assignee & Due Date Grid */}
          <div className="form-row">
            <Input
              id={`${formId}-assignee`}
              name="assignee"
              type="text"
              label="Assignee"
              required
              value={values.assignee}
              onChange={handleChange}
              onBlur={handleBlur}
              error={touched.assignee ? errors.assignee : undefined}
              isValidIndicator={Boolean(touched.assignee && !errors.assignee)}
              disabled={isSubmitting}
            />

            <Input
              id={`${formId}-dueDate`}
              name="dueDate"
              type="date"
              label="Target Due Date"
              required
              value={values.dueDate}
              onChange={handleChange}
              onBlur={handleBlur}
              error={touched.dueDate ? errors.dueDate : undefined}
              disabled={isSubmitting}
            />
          </div>

          {/* Accessible Description Textarea */}
          <div className="form-group">
            <div className="form-label-row">
              <label htmlFor={`${formId}-description`} className="form-label">
                Task Description & Acceptance Criteria <span className="form-required" aria-hidden="true">*</span>
              </label>
              <span className="form-char-count">{values.description.length} chars</span>
            </div>
            <textarea
              id={`${formId}-description`}
              name="description"
              rows={3}
              required
              aria-invalid={descriptionError ? true : undefined}
              aria-describedby={descriptionError ? descriptionErrorId : undefined}
              className={`form-textarea ${descriptionError ? 'form-input--error' : ''}`}
              placeholder="Describe what needs to be implemented and verified..."
              value={values.description}
              onChange={handleChange}
              onBlur={handleBlur}
              disabled={isSubmitting}
            />
            {descriptionError && (
              <span id={descriptionErrorId} className="form-error-msg" role="alert">
                <AlertCircle size={13} aria-hidden="true" /> {descriptionError}
              </span>
            )}
          </div>

          {/* Mentor Testing Feature: Simulate Server Failure */}
          <div className="form-test-mode">
            <label className="test-mode-toggle">
              <input
                type="checkbox"
                checked={simulateServerError}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSimulateServerError(e.target.checked)}
              />
              <span className="test-mode-label">
                <Bug size={14} aria-hidden="true" /> Simulate Server Rejection (HTTP 422) for mentor testing
              </span>
            </label>
          </div>

          {/* Modal Form Actions */}
          <div className="modal-actions">
            <Button variant="secondary" onClick={onClose} type="button" disabled={isSubmitting}>
              Cancel
            </Button>
            <Button
              variant="primary"
              type="submit"
              isLoading={isSubmitting}
              icon={isSubmitting ? Loader2 : PlusCircle}
            >
              {isSubmitting ? 'Submitting to API...' : 'Create Task'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
