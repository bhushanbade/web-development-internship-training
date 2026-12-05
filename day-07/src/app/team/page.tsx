import { getTeamMembers } from '@/lib/tasks';

/**
 * Team Page (Server Component — route "/team").
 */
export default function TeamPage() {
  const members = getTeamMembers();

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Team Directory</h1>
          <p className="page-subtitle">Rendered as a Next.js Server Component on route /team</p>
        </div>
      </div>

      <section className="team-grid" aria-label="Team members">
        {members.map((member) => (
          <article key={member.id} className="team-card">
            <div className="team-card__avatar" aria-hidden="true">
              {member.avatar}
            </div>
            <h2 style={{ fontSize: '1rem', fontWeight: 700 }}>{member.name}</h2>
            <span style={{ fontSize: '0.82rem', color: '#64748b' }}>{member.role}</span>
            <p
              style={{
                fontSize: '0.8rem',
                color: '#475569',
                background: '#f8fafc',
                padding: '0.35rem 0.7rem',
                borderRadius: '6px',
                margin: '0.35rem 0'
              }}
            >
              {member.focus}
            </p>
            <span className="badge badge--success">Active</span>
          </article>
        ))}
      </section>
    </>
  );
}
