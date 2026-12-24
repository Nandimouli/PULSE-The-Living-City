import type { Request, Response } from 'express';
import { sendSuccess } from '../utils/apiResponse.js';

export function getMe(req: Request, res: Response) {
  return sendSuccess(res, { user: req.user });
}
