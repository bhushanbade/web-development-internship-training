'use client';

import Link from 'next/link';

export default function TaskDetailError({
  error,
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <section className="card" role="alert">
      <div className="card__body" style={{ textAlign: 'center', padding: '2rem 1.5rem' }}>
        <h2 className="page-title" style={{ color: '#991b1b' }}>
          Could Not Load Task Detail
        </h2>
        <p className="page-subtitle" style={{ margin: '0.5rem 0 1.25rem' }}>
          {error.message}
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem' }}>
          <button type="button" className="btn btn--primary" onClick={() => reset()}>
            Try Again
          </button>
          <Link href="/tasks" className="btn btn--secondary">
            Back to Tasks
          </Link>
        </div>
      </div>
    </section>
  );
}
