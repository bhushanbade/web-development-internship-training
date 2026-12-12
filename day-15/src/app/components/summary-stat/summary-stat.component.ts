import { Component, input } from '@angular/core';

@Component({
  selector: 'app-summary-stat',
  standalone: true,
  template: `
    <div class="stat-card" [class]="'stat-card stat-card--' + tone()">
      <span class="stat-card__label">{{ label() }}</span>
      <strong class="stat-card__value">{{ value() }}</strong>
    </div>
  `,
  styles: `
    .stat-card {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      padding: 1rem 1.25rem;
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
      border-top: 3px solid #2563eb;
    }
    .stat-card--success { border-top-color: #059669; }
    .stat-card--warning { border-top-color: #d97706; }
    .stat-card--purple { border-top-color: #7c3aed; }
    .stat-card__label { font-size: 0.85rem; color: #64748b; font-weight: 500; }
    .stat-card__value { font-size: 1.75rem; color: #0f172a; line-height: 1.2; }
  `
})
export class SummaryStatComponent {
  readonly label = input.required<string>();
  readonly value = input.required<number>();
  readonly tone = input<'primary' | 'success' | 'warning' | 'purple'>('primary');
}
