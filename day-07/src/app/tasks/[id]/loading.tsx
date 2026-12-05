export default function TaskDetailLoading() {
  return (
    <section className="card" aria-busy="true" aria-label="Loading task details">
      <div className="card__body" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
        <div style={{ height: '24px', width: '40%', background: '#e2e8f0', borderRadius: '6px' }} />
        <div style={{ height: '48px', width: '85%', background: '#f1f5f9', borderRadius: '8px' }} />
        <div style={{ height: '90px', width: '100%', background: '#f1f5f9', borderRadius: '8px' }} />
      </div>
    </section>
  );
}
