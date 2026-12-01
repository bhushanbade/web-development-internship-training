import React from 'react';
import Badge from '../Common/Badge';
import { TeamMember } from '../../types';

export interface TeamViewProps {
  members: TeamMember[];
}

/**
 * Displays the team members working on the project.
 */
export default function TeamView({ members }: TeamViewProps): React.JSX.Element {
  return (
    <section className="tab-pane" aria-label="Team directory">
      <div className="section-header">
        <div>
          <h2 className="section-title">Team Members</h2>
          <p className="section-subtitle">People working together on this project</p>
        </div>
      </div>

      <div className="team-grid">
        {members.map((member) => (
          <article key={member.name} className="team-card">
            <div className="team-card__avatar" aria-hidden="true">
              {member.avatar}
            </div>
            <h3 className="team-card__name">{member.name}</h3>
            <span className="team-card__role">{member.role}</span>
            <p className="team-card__focus">{member.focus}</p>
            <Badge variant="success" size="small">Active</Badge>
          </article>
        ))}
      </div>
    </section>
  );
}
