<?php

namespace App\Http\Controllers;

use App\Models\Task;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class TaskController extends Controller
{
    /**
     * GET /api/tasks — List tasks with optional status and priority filters.
     */
    public function index(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'status' => ['sometimes', Rule::in(Task::STATUSES)],
            'priority' => ['sometimes', Rule::in(Task::PRIORITIES)],
        ]);

        $query = Task::query()->orderByDesc('id');

        if (isset($validated['status'])) {
            $query->where('status', $validated['status']);
        }
        if (isset($validated['priority'])) {
            $query->where('priority', $validated['priority']);
        }

        $tasks = $query->get();

        return response()->json([
            'data' => $tasks,
            'total' => $tasks->count(),
        ]);
    }

    /**
     * POST /api/tasks — Validate and create a new task resource.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'min:3', 'max:160'],
            'description' => ['nullable', 'string', 'max:1000'],
            'status' => ['sometimes', Rule::in(Task::STATUSES)],
            'priority' => ['sometimes', Rule::in(Task::PRIORITIES)],
            'assignee' => ['sometimes', 'string', 'min:2', 'max:100'],
            'due_date' => ['nullable', 'date'],
        ]);

        $task = Task::create([
            'title' => trim($validated['title']),
            'description' => $validated['description'] ?? '',
            'status' => $validated['status'] ?? 'Pending',
            'priority' => $validated['priority'] ?? 'Medium',
            'assignee' => $validated['assignee'] ?? 'Bhushan Bade',
            'due_date' => $validated['due_date'] ?? null,
        ]);

        return response()->json(['data' => $task], 201);
    }

    /**
     * GET /api/tasks/{task} — Fetch a single task using Route Model Binding.
     */
    public function show(Task $task): JsonResponse
    {
        return response()->json(['data' => $task]);
    }

    /**
     * PATCH/PUT /api/tasks/{task} — Validate and update task fields.
     */
    public function update(Request $request, Task $task): JsonResponse
    {
        $validated = $request->validate([
            'title' => ['sometimes', 'required', 'string', 'min:3', 'max:160'],
            'description' => ['sometimes', 'nullable', 'string', 'max:1000'],
            'status' => ['sometimes', Rule::in(Task::STATUSES)],
            'priority' => ['sometimes', Rule::in(Task::PRIORITIES)],
            'assignee' => ['sometimes', 'string', 'min:2', 'max:100'],
            'due_date' => ['sometimes', 'nullable', 'date'],
        ]);

        $task->fill($validated);
        $task->save();

        return response()->json(['data' => $task->fresh()]);
    }

    /**
     * DELETE /api/tasks/{task} — Delete a task resource.
     */
    public function destroy(Task $task): JsonResponse
    {
        $task->delete();

        return response()->json(null, 204);
    }
}
