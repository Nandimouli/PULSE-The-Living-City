import type { NextFunction, Request, Response } from 'express';
import * as profileService from '../services/profileService.js';
import { sendSuccess } from '../utils/apiResponse.js';

export async function getProfile(req: Request, res: Response, next: NextFunction) {
  try {
    const profile = await profileService.getProfileById(req.user!.id);
    return sendSuccess(res, { profile });
  } catch (err) {
    return next(err);
  }
}

export async function updateProfile(req: Request, res: Response, next: NextFunction) {
  try {
    const profile = await profileService.updateProfileById(req.user!.id, req.body);
    return sendSuccess(res, { profile });
  } catch (err) {
    return next(err);
  }
}

export async function getImpactPassport(req: Request, res: Response, next: NextFunction) {
  try {
    const passport = await profileService.getImpactPassport(req.user!.id);
    return sendSuccess(res, { passport });
  } catch (err) {
    return next(err);
  }
}
