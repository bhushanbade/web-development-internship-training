<?php

namespace Tests\Feature;

use App\Models\Project;
use App\Models\Task;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TaskApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_lists_paginated_tasks_with_project_and_assignee_relationships(): void
    {
        $project = Project::factory()->create(['name' => 'PugArch Capstone']);
        $user = User::factory()->create(['name' => 'Bhushan Bade', 'role' => 'intern']);
        Task::factory()->count(15)->create([
            'project_id' => $project->id,
            'assignee_id' => $user->id,
        ]);

        $response = $this->getJson('/api/tasks?per_page=5');

        $response->assertOk()
            ->assertJsonCount(5, 'data')
            ->assertJsonPath('meta.total', 15)
            ->assertJsonPath('meta.per_page', 5)
            ->assertJsonPath('data.0.project.name', 'PugArch Capstone')
            ->assertJsonPath('data.0.assignee.name', 'Bhushan Bade');
    }

    public function test_it_creates_updates_and_deletes_task_with_form_request_validation(): void
    {
        $project = Project::factory()->create();
        $user = User::factory()->create();

        // Form Request rejects short title and nonexistent project_id with HTTP 422
        $invalid = $this->postJson('/api/tasks', [
            'project_id' => 99999,
            'title' => 'ab',
        ]);
        $invalid->assertStatus(422)->assertJsonValidationErrors(['project_id', 'title']);

        // Valid creation returns 201 with eager-loaded parent relationships
        $created = $this->postJson('/api/tasks', [
            'project_id' => $project->id,
            'assignee_id' => $user->id,
            'title' => 'Implement Eloquent Form Requests',
            'priority' => 'High',
        ]);
        $created->assertStatus(201)
            ->assertJsonPath('data.title', 'Implement Eloquent Form Requests')
            ->assertJsonPath('data.project.id', $project->id);

        $taskId = $created->json('data.id');

        $updated = $this->patchJson("/api/tasks/{$taskId}", ['status' => 'Completed']);
        $updated->assertOk()->assertJsonPath('data.status', 'Completed');

        $deleted = $this->deleteJson("/api/tasks/{$taskId}");
        $deleted->assertNoContent();
    }

    public function test_project_detail_eager_loads_child_tasks(): void
    {
        $project = Project::factory()->create(['name' => 'Backend Training']);
        Task::factory()->count(3)->create(['project_id' => $project->id]);

        $response = $this->getJson("/api/projects/{$project->id}");

        $response->assertOk()
            ->assertJsonPath('data.tasks_count', 3)
            ->assertJsonCount(3, 'data.tasks');
    }
}
