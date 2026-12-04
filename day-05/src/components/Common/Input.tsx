import React, { useId } from 'react';
import { AlertCircle, CheckCircle2, LucideIcon } from 'lucide-react';
import './Input.css';

export interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string;
  error?: string;
  isValidIndicator?: boolean;
  helperText?: string;
  icon?: LucideIcon | React.ComponentType<{ size?: number; className?: string }>;
  onClear?: () => void;
  containerClassName?: string;
}

/**
 * Reusable accessible Input component (Day 4).
 * Supports label association, required markers, error announcements (aria-invalid + aria-describedby),
 * optional leading icon, and optional clear button.
 */
export default function Input({
  id,
  label,
  error,
  isValidIndicator = false,
  helperText,
  icon: Icon,
  onClear,
  required,
  className = '',
  containerClassName = '',
  value,
  ...rest
}: InputProps): React.JSX.Element {
  const generatedId = useId();
  const inputId = id || generatedId;
  const errorId = `${inputId}-error`;
  const helperId = `${inputId}-helper`;

  const describedBy = [
    error ? errorId : null,
    helperText ? helperId : null
  ]
    .filter(Boolean)
    .join(' ') || undefined;

  return (
    <div className={`ui-field ${containerClassName}`}>
      {label && (
        <div className="ui-field__label-row">
          <label htmlFor={inputId} className="ui-field__label">
            {label}
            {required && (
              <span className="ui-field__required" aria-hidden="true">
                {' '}*
              </span>
            )}
          </label>
          {isValidIndicator && !error && (
            <span className="ui-field__valid">
              <CheckCircle2 size={13} aria-hidden="true" /> Valid
            </span>
          )}
        </div>
      )}

      <div className="ui-field__control-wrapper">
        {Icon && (
          <Icon className="ui-field__icon" size={16} aria-hidden="true" />
        )}

        <input
          id={inputId}
          value={value}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={[
            'ui-field__input',
            Icon ? 'ui-field__input--with-icon' : '',
            onClear && value ? 'ui-field__input--with-clear' : '',
            error ? 'ui-field__input--error' : '',
            className
          ]
            .filter(Boolean)
            .join(' ')}
          {...rest}
        />

        {onClear && value && String(value).length > 0 && (
          <button
            type="button"
            className="ui-field__clear-btn"
            onClick={onClear}
            aria-label={`Clear ${label || rest['aria-label'] || 'input'}`}
            title="Clear input"
          >
            &times;
          </button>
        )}
      </div>

      {helperText && !error && (
        <span id={helperId} className="ui-field__helper">
          {helperText}
        </span>
      )}

      {error && (
        <span id={errorId} className="ui-field__error" role="alert">
          <AlertCircle size={13} aria-hidden="true" /> {error}
        </span>
      )}
    </div>
  );
}
