import TaskExplorer from '@/components/TaskExplorer';
import { getAllTasks } from '@/lib/tasks';

/**
 * Tasks List Page (Server Component — route "/tasks").
 * Loads tasks on the server and passes them to the TaskExplorer Client Component.
 */
export default function TasksPage() {
  const tasks = getAllTasks();
  return <TaskExplorer initialTasks={tasks} />;
}
