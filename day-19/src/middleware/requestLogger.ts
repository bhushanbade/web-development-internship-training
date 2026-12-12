import { randomUUID } from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';

export interface LogEntry {
  timestamp: string;
  requestId: string;
  method: string;
  path: string;
  statusCode: number;
  durationMs: number;
}

/**
 * Structured JSON logger with X-Request-Id tracing.
 * Never logs Authorization headers, cookies, or secret payloads.
 */
export function createRequestLogger(
  logLevel: 'silent' | 'info' | 'error' = 'info',
  sink: (entry: LogEntry) => void = (entry) => console.log(JSON.stringify(entry))
) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const requestId =
      (typeof req.headers['x-request-id'] === 'string' && req.headers['x-request-id'].trim()) ||
      randomUUID();
    const started = performance.now();

    res.setHeader('X-Request-Id', requestId);

    res.on('finish', () => {
      if (logLevel === 'silent') return;
      if (logLevel === 'error' && res.statusCode < 500) return;

      sink({
        timestamp: new Date().toISOString(),
        requestId,
        method: req.method,
        path: req.originalUrl.split('?')[0],
        statusCode: res.statusCode,
        durationMs: Number((performance.now() - started).toFixed(2))
      });
    });

    next();
  };
}
