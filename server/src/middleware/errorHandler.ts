import type { NextFunction, Request, Response } from 'express';
import { MulterError } from 'multer';
import { env } from '../config/environment.js';
import { sendError } from '../utils/apiResponse.js';

export class AppError extends Error {
  statusCode: number;
  code: string;

  constructor(statusCode: number, code: string, message: string) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
  }
}

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof AppError) {
    return sendError(res, err.statusCode, err.code, err.message);
  }

  if (err instanceof MulterError) {
    const msg =
      err.code === 'LIMIT_FILE_SIZE'
        ? 'Uploaded file exceeds the 5 MB size limit.'
        : err.message;
    return sendError(res, 400, 'UPLOAD_ERROR', msg);
  }

  if (err instanceof Error && err.message.startsWith('DATABASE_UNCONFIGURED')) {
    return sendError(
      res,
      503,
      'DATABASE_UNAVAILABLE',
      'PostgreSQL database is not configured in this environment.'
    );
  }

  if (env.NODE_ENV !== 'test') {
    console.error('[Server Error]', err);
  }

  const message =
    env.NODE_ENV === 'production'
      ? 'An unexpected internal error occurred.'
      : err instanceof Error
        ? err.message
        : 'Unknown server error';

  return sendError(res, 500, 'INTERNAL_ERROR', message);
}
