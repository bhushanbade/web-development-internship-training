import React from 'react';
import { Check, Clock } from 'lucide-react';
import Badge from '../Common/Badge';

const completedMilestones = [
  { day: 'Day 1', title: 'React Basics', detail: 'Header, sidebar menu, summary cards, and clean components.' },
  { day: 'Day 2', title: 'Forms & Loading States', detail: 'Searchable list, form validation, loading skeletons, errors, and toast alerts.' },
  { day: 'Day 3', title: 'TypeScript Safety', detail: 'Clear data shapes and strict type checks across every component.' },
  { day: 'Day 4', title: 'Reusable UI & Tests', detail: 'Reusable buttons, inputs, tables, accessibility, and automated tests.' }
];

const upcomingMilestones = [
  { days: 'Day 5', title: 'Frontend Checkpoint — UI polish & demo' },
  { days: 'Days 6–7', title: 'Next.js — App Router pages and data fetching' },
  { days: 'Days 8–12', title: 'Backend & Database — Express APIs, PostgreSQL, login & docs' },
  { days: 'Days 13–17', title: 'Laravel & Angular — MVC APIs and Angular frontend' },
  { days: 'Days 18–20', title: 'Final Capstone — Full-stack connection, polish & presentation' }
];

/**
 * Displays what has been built (Days 1–4) and the note for upcoming days (Days 5–20).
 */
export default function SettingsView(): React.JSX.Element {
  return (
    <section className="tab-pane" aria-label="Training progress and roadmap">
      <div className="panel-card">
        <div className="panel-card__header">
          <div>
            <h2 className="panel-card__title">Completed Work (Days 1–4)</h2>
            <p className="section-subtitle">Everything active in this app right now</p>
          </div>
          <Badge variant="success" size="small">Up to Day 4</Badge>
        </div>
        <div className="settings-checklist">
          {completedMilestones.map((item) => (
            <div key={item.day} className="checklist-item checklist-item--done">
              <Check className="check-icon" size={18} aria-hidden="true" />
              <div>
                <strong>{item.day} — {item.title}:</strong> {item.detail}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="panel-card">
        <div className="panel-card__header">
          <div>
            <h2 className="panel-card__title">Future Days Note (Days 5–20)</h2>
            <p className="section-subtitle">Planned modules ready to build when requested next</p>
          </div>
          <Badge variant="neutral" size="small">Upcoming</Badge>
        </div>
        <div className="settings-checklist">
          {upcomingMilestones.map((item) => (
            <div key={item.days} className="checklist-item">
              <Clock className="pending-icon" size={18} aria-hidden="true" />
              <div>
                <strong>{item.days}:</strong> {item.title}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
