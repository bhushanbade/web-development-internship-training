import { useState, useEffect, useCallback } from 'react';
import { fetchTasks, createTask, updateTaskStatus, deleteTask } from '../services/api';
import { Task, TaskStatus, CreateTaskDTO } from '../types';

export interface UseTasksResult {
  tasks: Task[];
  isLoading: boolean;
  error: Error | null;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  statusFilter: string;
  setStatusFilter: (status: string) => void;
  priorityFilter: string;
  setPriorityFilter: (priority: string) => void;
  categoryFilter: string;
  setCategoryFilter: (category: string) => void;
  slowNetwork: boolean;
  setSlowNetwork: (slow: boolean) => void;
  simulateError: boolean;
  setSimulateError: (simulate: boolean) => void;
  retry: () => void;
  resetFilters: () => void;
  addTask: (taskData: CreateTaskDTO, shouldFailOnServer: boolean) => Promise<Task>;
  toggleTaskStatus: (taskId: number, nextStatus: TaskStatus) => Promise<Task>;
  removeTask: (taskId: number) => Promise<void>;
}

/**
 * Custom hook that handles everything about loading, filtering, and saving tasks.
 * Keeping this logic here keeps App.tsx short and easy to read.
 */
export function useTasks(): UseTasksResult {
  // List of tasks returned by the API
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<Error | null>(null);
  const [refreshCount, setRefreshCount] = useState<number>(0);

  // Search and dropdown filter values
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  // Demo toggles to test slow loading and error recovery
  const [slowNetwork, setSlowNetwork] = useState<boolean>(false);
  const [simulateError, setSimulateError] = useState<boolean>(false);

  // Fetch matching tasks whenever search or filters change
  useEffect(() => {
    const controller = new AbortController();

    // Step 1: Wait 280ms after the user stops typing before calling the API
    const timer = setTimeout(() => {
      setIsLoading(true);
      setError(null);

      // Step 2: Request tasks and pass the abort signal so old requests can be cancelled
      fetchTasks({
        search: searchQuery,
        status: statusFilter,
        priority: priorityFilter,
        category: categoryFilter,
        delayMs: slowNetwork ? 1500 : 400,
        simulateError,
        signal: controller.signal
      })
        .then((response) => {
          setTasks(response.data);
          setIsLoading(false);
        })
        .catch((err: unknown) => {
          // Ignore errors from requests we cancelled on purpose
          if (err instanceof DOMException && err.name === 'AbortError') {
            return;
          }
          setError(err instanceof Error ? err : new Error('Could not load tasks.'));
          setIsLoading(false);
        });
    }, 280);

    // Step 3: Cleanup cancels the timer and old request before the next run
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [searchQuery, statusFilter, priorityFilter, categoryFilter, slowNetwork, simulateError, refreshCount]);

  const retry = useCallback((): void => {
    setSimulateError(false);
    setRefreshCount((count) => count + 1);
  }, []);

  const resetFilters = useCallback((): void => {
    setSearchQuery('');
    setStatusFilter('all');
    setPriorityFilter('all');
    setCategoryFilter('all');
  }, []);

  const addTask = useCallback(async (taskData: CreateTaskDTO, shouldFailOnServer: boolean): Promise<Task> => {
    const created = await createTask(taskData, { simulateError: shouldFailOnServer });
    setTasks((prev) => [created, ...prev]);
    return created;
  }, []);

  const toggleTaskStatus = useCallback(async (taskId: number, nextStatus: TaskStatus): Promise<Task> => {
    const updated = await updateTaskStatus(taskId, nextStatus);
    setTasks((prev) => prev.map((task) => (task.id === taskId ? updated : task)));
    return updated;
  }, []);

  const removeTask = useCallback(async (taskId: number): Promise<void> => {
    await deleteTask(taskId);
    setTasks((prev) => prev.filter((task) => task.id !== taskId));
  }, []);

  return {
    tasks,
    isLoading,
    error,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    priorityFilter,
    setPriorityFilter,
    categoryFilter,
    setCategoryFilter,
    slowNetwork,
    setSlowNetwork,
    simulateError,
    setSimulateError,
    retry,
    resetFilters,
    addTask,
    toggleTaskStatus,
    removeTask
  };
}
