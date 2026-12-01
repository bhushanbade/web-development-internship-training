import React from 'react';
import { LucideIcon } from 'lucide-react';
import { ButtonVariant, ButtonSize } from '../../types';
import './Button.css';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: LucideIcon | React.ComponentType<{ size?: number; className?: string }>;
  isLoading?: boolean;
}

/**
 * Reusable accessible Button component (Day 4).
 * Extends standard HTML button attributes with variant/size styling, optional icon,
 * and accessible loading/disabled states.
 */
export default function Button({
  children,
  onClick,
  variant = 'primary',
  size = 'medium',
  icon: Icon,
  disabled = false,
  isLoading = false,
  type = 'button',
  className = '',
  ...rest
}: ButtonProps): React.JSX.Element {
  return (
    <button
      type={type}
      className={`btn btn--${variant} btn--${size} ${className}`}
      onClick={onClick}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      {...rest}
    >
      {Icon && <Icon className="btn__icon" size={size === 'small' ? 14 : 18} aria-hidden="true" />}
      <span>{children}</span>
    </button>
  );
}
