import type { NextFunction, Request, RequestHandler, Response } from 'express';
import { ZodError, type ZodTypeAny } from 'zod';
import { HttpError, type ErrorDetail } from '../utils/httpError.js';

export interface ValidationSchemas {
  body?: ZodTypeAny;
  query?: ZodTypeAny;
  params?: ZodTypeAny;
}

export interface ValidatedParts<TBody = unknown, TQuery = unknown, TParams = unknown> {
  body: TBody;
  query: TQuery;
  params: TParams;
}

function mapZodIssues(prefix: string, err: ZodError): ErrorDetail[] {
  return err.issues.map((issue) => ({
    field: issue.path.length > 0 ? `${prefix}.${issue.path.join('.')}` : prefix,
    message: issue.message
  }));
}

/**
 * Validates params, query, and body with Zod and stores typed results in res.locals.validated
 * (avoiding Express 5 read-only req.query mutation issues).
 */
export function validateRequest(schemas: ValidationSchemas): RequestHandler {
  return (req: Request, res: Response, next: NextFunction): void => {
    const details: ErrorDetail[] = [];
    const validated: ValidatedParts = {
      body: req.body,
      query: req.query,
      params: req.params
    };

    if (schemas.params) {
      const parsed = schemas.params.safeParse(req.params);
      if (!parsed.success) {
        details.push(...mapZodIssues('params', parsed.error));
      } else {
        validated.params = parsed.data;
      }
    }

    if (schemas.query) {
      const parsed = schemas.query.safeParse(req.query);
      if (!parsed.success) {
        details.push(...mapZodIssues('query', parsed.error));
      } else {
        validated.query = parsed.data;
      }
    }

    if (schemas.body) {
      const parsed = schemas.body.safeParse(req.body ?? {});
      if (!parsed.success) {
        details.push(...mapZodIssues('body', parsed.error));
      } else {
        validated.body = parsed.data;
      }
    }

    if (details.length > 0) {
      next(new HttpError('Request validation failed.', 400, 'VALIDATION_ERROR', details));
      return;
    }

    res.locals.validated = validated;
    next();
  };
}

export function getValidated<TBody = unknown, TQuery = unknown, TParams = unknown>(
  res: Response
): ValidatedParts<TBody, TQuery, TParams> {
  return res.locals.validated as ValidatedParts<TBody, TQuery, TParams>;
}
