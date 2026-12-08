<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return response()->json([
        'app' => 'Day 14 Laravel Eloquent & Relationships API',
        'endpoints' => ['/api/projects', '/api/tasks'],
    ]);
});
