<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Task extends Model
{
    public const STATUSES = ['Pending', 'In Progress', 'Completed'];
    public const PRIORITIES = ['Low', 'Medium', 'High'];

    /**
     * Mass-assignable attributes for Task creation and updates.
     *
     * @var list<string>
     */
    protected $fillable = [
        'title',
        'description',
        'status',
        'priority',
        'assignee',
        'due_date',
    ];

    /**
     * Attribute type casting.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'due_date' => 'date:Y-m-d',
        ];
    }
}
