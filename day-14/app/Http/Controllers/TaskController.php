<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreTaskRequest;
use App\Http\Requests\UpdateTaskRequest;
use App\Http\Resources\TaskResource;
use App\Models\Task;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class TaskController extends Controller
{
    /**
     * GET /api/tasks — Paginated task list eager-loading project & assignee.
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $perPage = min(max((int) $request->integer('per_page', 10), 1), 50);

        $query = Task::query()
            ->with(['project', 'assignee'])
            ->orderByDesc('id');

        if ($request->filled('project_id')) {
            $query->where('project_id', $request->integer('project_id'));
        }
        if ($request->filled('status')) {
            $query->where('status', $request->string('status')->toString());
        }
        if ($request->filled('priority')) {
            $query->where('priority', $request->string('priority')->toString());
        }

        return TaskResource::collection($query->paginate($perPage));
    }

    /**
     * POST /api/tasks — Create a task validated by StoreTaskRequest.
     */
    public function store(StoreTaskRequest $request): JsonResponse
    {
        $task = Task::create([
            'project_id' => $request->integer('project_id'),
            'assignee_id' => $request->input('assignee_id'),
            'title' => trim($request->string('title')->toString()),
            'description' => $request->input('description') ?? '',
            'status' => $request->input('status', 'Pending'),
            'priority' => $request->input('priority', 'Medium'),
            'due_date' => $request->input('due_date'),
        ]);

        $task->load(['project', 'assignee']);

        return (new TaskResource($task))->response()->setStatusCode(201);
    }

    /**
     * GET /api/tasks/{task} — Show a single task with its parent project & assignee.
     */
    public function show(Task $task): TaskResource
    {
        $task->load(['project', 'assignee']);

        return new TaskResource($task);
    }

    /**
     * PATCH /api/tasks/{task} — Update task fields validated by UpdateTaskRequest.
     */
    public function update(UpdateTaskRequest $request, Task $task): TaskResource
    {
        $task->fill($request->validated());
        $task->save();
        $task->load(['project', 'assignee']);

        return new TaskResource($task);
    }

    /**
     * DELETE /api/tasks/{task} — Delete a task record.
     */
    public function destroy(Task $task): JsonResponse
    {
        $task->delete();

        return response()->json(null, 204);
    }
}
