import type { NextFunction, Request, Response } from 'express';
import * as aiService from '../services/aiService.js';
import { sendSuccess } from '../utils/apiResponse.js';

export async function categorize(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await aiService.suggestCategory(req.body.title, req.body.description);
    return sendSuccess(res, result);
  } catch (err) {
    return next(err);
  }
}

export async function improveDescription(req: Request, res: Response, next: NextFunction) {
  try {
    const result = aiService.improveDescriptionRuleBased(req.body.title, req.body.description);
    return sendSuccess(res, result);
  } catch (err) {
    return next(err);
  }
}

export async function findDuplicates(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await aiService.findPotentialDuplicates(req.body);
    return sendSuccess(res, result);
  } catch (err) {
    return next(err);
  }
}
