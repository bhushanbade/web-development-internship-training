import Link from 'next/link';

export default function TaskNotFound() {
  return (
    <section className="card">
      <div className="card__body" style={{ textAlign: 'center', padding: '2.5rem 1.5rem' }}>
        <h1 className="page-title">Task Not Found</h1>
        <p className="page-subtitle" style={{ margin: '0.5rem 0 1.25rem' }}>
          The requested task ID does not exist in this workspace.
        </p>
        <Link href="/tasks" className="btn btn--primary">
          Back to All Tasks
        </Link>
      </div>
    </section>
  );
}
