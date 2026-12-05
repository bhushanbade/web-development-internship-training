import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { createTaskRecord, fetchTasksAsync, TaskCategory, TaskPriority, TaskStatus } from '@/lib/tasks';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const search = searchParams.get('search') ?? '';
    const status = searchParams.get('status') ?? 'all';
    const simulateError = searchParams.get('error') === '1';
    const delayMs = Number(searchParams.get('delay') ?? '150');

    const tasks = await fetchTasksAsync({
      search,
      status,
      simulateError,
      delayMs: Number.isFinite(delayMs) ? Math.min(delayMs, 2000) : 150
    });

    return NextResponse.json({
      data: tasks,
      total: tasks.length,
      fetchedAt: new Date().toISOString()
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unexpected server error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Partial<{
      title: string;
      category: TaskCategory;
      assignee: string;
      priority: TaskPriority;
      status: TaskStatus;
      dueDate: string;
      description: string;
      notes: string;
    }>;

    if (!body.title || body.title.trim().length < 5) {
      return NextResponse.json(
        { error: 'Task title must be at least 5 characters.' },
        { status: 400 }
      );
    }

    const created = createTaskRecord({
      title: body.title.trim(),
      category: body.category ?? 'Frontend',
      assignee: body.assignee?.trim() || 'Bhushan Bade',
      priority: body.priority ?? 'Medium',
      status: body.status ?? 'In Progress',
      dueDate: body.dueDate || '2026-12-10',
      description: body.description?.trim() || 'Created via /api/tasks POST endpoint.',
      notes: body.notes?.trim() || 'Added in Day 7 client-to-server workflow.'
    });

    revalidatePath('/');
    revalidatePath('/tasks');
    revalidatePath('/progress');

    return NextResponse.json({ data: created }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }
}
