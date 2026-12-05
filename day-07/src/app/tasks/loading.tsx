export default function TasksLoading() {
  return (
    <section className="card" aria-busy="true" aria-label="Loading tasks">
      <div className="card__header">
        <span className="card__title">Loading tasks...</span>
      </div>
      <div className="card__body" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {[1, 2, 3, 4].map((row) => (
          <div
            key={row}
            style={{
              height: '64px',
              borderRadius: '10px',
              background: 'linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%)'
            }}
          />
        ))}
      </div>
    </section>
  );
}
