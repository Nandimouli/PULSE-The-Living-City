import type { NextFunction, Request, Response } from 'express';
import type { UserRole } from '../types/express.js';
import { sendError } from '../utils/apiResponse.js';

export function authorize(...allowedRoles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return sendError(res, 401, 'UNAUTHORIZED', 'Authentication is required.');
    }

    if (!allowedRoles.includes(req.user.role)) {
      return sendError(
        res,
        403,
        'FORBIDDEN',
        'You do not have permission to perform this action.'
      );
    }

    return next();
  };
}
