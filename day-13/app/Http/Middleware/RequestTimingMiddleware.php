<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Adds an X-Response-Time-Ms timing header to every handled API response.
 */
class RequestTimingMiddleware
{
    public function handle(Request $request, Closure $next): Response
    {
        $startedAt = microtime(true);

        /** @var Response $response */
        $response = $next($request);

        $elapsedMs = round((microtime(true) - $startedAt) * 1000, 2);
        $response->headers->set('X-Response-Time-Ms', (string) $elapsedMs);

        return $response;
    }
}
