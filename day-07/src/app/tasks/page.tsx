import TaskExplorer from '@/components/TaskExplorer';
import { fetchTasksAsync } from '@/lib/tasks';

export const dynamic = 'force-dynamic';

/**
 * Tasks List Page (Server Component — route "/tasks").
 * Fetches initial data dynamically on the server and passes it to TaskExplorer.
 */
export default async function TasksPage() {
  const tasks = await fetchTasksAsync({ delayMs: 20 });
  return <TaskExplorer initialTasks={tasks} />;
}
