import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import {
  deleteTaskRecord,
  fetchTaskByIdAsync,
  TaskStatus,
  updateTaskStatusRecord
} from '@/lib/tasks';

interface RouteContext {
  params: Promise<{ id: string }>;
}

const VALID_STATUSES: TaskStatus[] = ['Pending', 'In Progress', 'Completed'];

export async function GET(_request: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  const task = await fetchTaskByIdAsync(id);

  if (!task) {
    return NextResponse.json({ error: `Task ${id} not found.` }, { status: 404 });
  }

  return NextResponse.json({ data: task });
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const { id } = await context.params;

  try {
    const body = (await request.json()) as { status?: TaskStatus };
    if (!body.status || !VALID_STATUSES.includes(body.status)) {
      return NextResponse.json(
        { error: 'Status must be Pending, In Progress, or Completed.' },
        { status: 400 }
      );
    }

    const updated = updateTaskStatusRecord(id, body.status);
    if (!updated) {
      return NextResponse.json({ error: `Task ${id} not found.` }, { status: 404 });
    }

    revalidatePath('/');
    revalidatePath('/tasks');
    revalidatePath(`/tasks/${id}`);
    revalidatePath('/progress');

    return NextResponse.json({ data: updated });
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  const deleted = deleteTaskRecord(id);

  if (!deleted) {
    return NextResponse.json({ error: `Task ${id} not found.` }, { status: 404 });
  }

  revalidatePath('/');
  revalidatePath('/tasks');
  revalidatePath('/progress');

  return NextResponse.json({ deleted: true, id });
}
