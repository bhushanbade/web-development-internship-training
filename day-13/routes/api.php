<?php

use App\Http\Controllers\TaskController;
use Illuminate\Support\Facades\Route;

Route::get('/health', function () {
    return response()->json([
        'status' => 'ok',
        'service' => 'day-13-laravel-fundamentals',
    ]);
});

Route::middleware('request.timing')->group(function (): void {
    Route::apiResource('tasks', TaskController::class);
});
