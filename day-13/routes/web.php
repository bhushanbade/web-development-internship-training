<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return response()->json([
        'app' => config('app.name'),
        'docs' => 'Use /api/tasks for REST CRUD endpoints',
    ]);
});
