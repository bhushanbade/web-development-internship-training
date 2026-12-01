import React from 'react';
import { LucideIcon } from 'lucide-react';
import { TrendDirection } from '../../types';
import './SummaryCard.css';

export interface SummaryCardProps {
  title: string;
  value: string | number;
  change?: string;
  changeType?: TrendDirection;
  icon?: LucideIcon | React.ComponentType<{ size?: number }>;
  trendLabel?: string;
  accentColor?: string;
}

/**
 * Reusable Summary Card component.
 * Demonstrates: Typed string/number union for values and typed TrendDirection.
 */
export default function SummaryCard({
  title,
  value,
  change,
  changeType = 'positive',
  icon: Icon,
  trendLabel = 'vs last period',
  accentColor = '#3b82f6'
}: SummaryCardProps): React.JSX.Element {
  const isPositive = changeType === 'positive';
  const isNegative = changeType === 'negative';

  return (
    <div className="summary-card">
      <div className="summary-card__header">
        <span className="summary-card__title">{title}</span>
        {Icon && (
          <div 
            className="summary-card__icon-wrapper" 
            style={{ backgroundColor: `${accentColor}18`, color: accentColor }}
          >
            <Icon size={20} />
          </div>
        )}
      </div>

      <div className="summary-card__body">
        <span className="summary-card__value">{value}</span>
      </div>

      <div className="summary-card__footer">
        {change && (
          <span className={`summary-card__trend summary-card__trend--${changeType}`}>
            {isPositive && '↑ '}
            {isNegative && '↓ '}
            {change}
          </span>
        )}
        {trendLabel && <span className="summary-card__trend-label">{trendLabel}</span>}
      </div>
    </div>
  );
}
