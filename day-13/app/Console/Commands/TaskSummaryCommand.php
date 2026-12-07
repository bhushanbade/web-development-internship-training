<?php

namespace App\Console\Commands;

use App\Models\Task;
use Illuminate\Console\Command;

class TaskSummaryCommand extends Command
{
    protected $signature = 'tasks:summary';
    protected $description = 'Display counts of tasks grouped by workflow status';

    public function handle(): int
    {
        $total = Task::count();
        $completed = Task::where('status', 'Completed')->count();
        $inProgress = Task::where('status', 'In Progress')->count();
        $pending = Task::where('status', 'Pending')->count();

        $this->table(
            ['Metric', 'Count'],
            [
                ['Total Tasks', $total],
                ['Completed', $completed],
                ['In Progress', $inProgress],
                ['Pending', $pending],
            ]
        );

        return self::SUCCESS;
    }
}
