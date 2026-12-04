import React from 'react';
import { BadgeVariant, BadgeSize } from '../../types';
import './Badge.css';

export interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  size?: BadgeSize;
}

/**
 * Reusable Badge component for status, priority, and tags.
 * Demonstrates: Typed Props with literal union variants and React.ReactNode children.
 */
export default function Badge({ 
  children, 
  variant = 'neutral', 
  size = 'medium' 
}: BadgeProps): React.JSX.Element {
  const badgeClass = `badge badge--${variant} badge--${size}`;
  
  return (
    <span className={badgeClass}>
      {children}
    </span>
  );
}
