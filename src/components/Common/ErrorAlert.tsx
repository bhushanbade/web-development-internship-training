import React from 'react';
import { AlertOctagon, RotateCcw } from 'lucide-react';
import Button from './Button';
import './ErrorAlert.css';

export interface ErrorAlertProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  isRetrying?: boolean;
}

/**
 * ErrorAlert Component — Demonstrates Error UI State.
 * Demonstrates: Optional callback and boolean state props.
 */
export default function ErrorAlert({
  title = 'Failed to load data',
  message,
  onRetry,
  isRetrying = false
}: ErrorAlertProps): React.JSX.Element {
  return (
    <div className="error-alert" role="alert">
      <div className="error-alert__icon-wrapper">
        <AlertOctagon size={28} className="error-alert__icon" />
      </div>
      <div className="error-alert__body">
        <h4 className="error-alert__title">{title}</h4>
        <p className="error-alert__message">{message}</p>
        {onRetry && (
          <div className="error-alert__actions">
            <Button
              variant="danger"
              size="small"
              icon={RotateCcw}
              onClick={onRetry}
              disabled={isRetrying}
            >
              {isRetrying ? 'Retrying Connection...' : 'Retry Request'}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
