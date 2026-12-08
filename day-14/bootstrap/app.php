<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        // Default stateless API middleware applies to routes/api.php.
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        // ValidationException automatically renders JSON 422 responses for API requests.
    })
    ->create();
