import type { NextFunction, Request, Response } from 'express';
import { type AnyZodObject, ZodError } from 'zod';
import { sendError } from '../utils/apiResponse.js';

export function validate(schema: AnyZodObject) {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = schema.parse({
        body: req.body,
        query: req.query,
        params: req.params,
      });

      req.body = parsed.body ?? req.body;
      req.query = parsed.query ?? req.query;
      req.params = parsed.params ?? req.params;
      return next();
    } catch (err) {
      if (err instanceof ZodError) {
        return sendError(res, 400, 'VALIDATION_ERROR', 'Request validation failed.', err.flatten());
      }
      return next(err);
    }
  };
}
