<?php

namespace Database\Seeders;

use App\Models\Project;
use App\Models\Task;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $intern = User::factory()->create([
            'name' => 'Bhushan Bade',
            'email' => 'bhushan@pugarch.dev',
            'role' => 'intern',
        ]);

        $manager = User::factory()->create([
            'name' => 'Alex Rivera',
            'email' => 'alex@pugarch.dev',
            'role' => 'manager',
        ]);

        $capstone = Project::factory()->create([
            'name' => 'PugArch Task Hub',
            'description' => 'Intern Capstone Project Management System',
            'status' => 'active',
        ]);

        Task::factory()->count(8)->create([
            'project_id' => $capstone->id,
            'assignee_id' => $intern->id,
        ]);

        Task::factory()->count(4)->create([
            'project_id' => $capstone->id,
            'assignee_id' => $manager->id,
        ]);
    }
}
