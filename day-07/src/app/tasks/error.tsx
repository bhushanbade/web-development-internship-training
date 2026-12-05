'use client';

import { useEffect } from 'react';

export default function TasksError({
  error,
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Tasks route error:', error);
  }, [error]);

  return (
    <section className="card" role="alert">
      <div className="card__body" style={{ textAlign: 'center', padding: '2rem 1.5rem' }}>
        <h2 className="page-title" style={{ color: '#991b1b' }}>
          Failed to Load Tasks
        </h2>
        <p className="page-subtitle" style={{ margin: '0.5rem 0 1.25rem' }}>
          {error.message || 'An unexpected error occurred while fetching task data.'}
        </p>
        <button type="button" className="btn btn--primary" onClick={() => reset()}>
          Retry Loading
        </button>
      </div>
    </section>
  );
}
