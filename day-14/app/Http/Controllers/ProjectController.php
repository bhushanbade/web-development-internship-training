<?php

namespace App\Http\Controllers;

use App\Http\Resources\ProjectResource;
use App\Models\Project;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class ProjectController extends Controller
{
    /**
     * GET /api/projects — Paginated projects with task counts.
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $perPage = min(max((int) $request->integer('per_page', 10), 1), 50);
        $projects = Project::query()
            ->withCount('tasks')
            ->orderByDesc('id')
            ->paginate($perPage);

        return ProjectResource::collection($projects);
    }

    /**
     * GET /api/projects/{project} — Single project eager-loading child tasks.
     */
    public function show(Project $project): ProjectResource
    {
        $project->load(['tasks.assignee'])->loadCount('tasks');

        return new ProjectResource($project);
    }
}
