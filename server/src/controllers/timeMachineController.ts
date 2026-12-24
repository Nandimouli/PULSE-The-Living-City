import type { NextFunction, Request, Response } from 'express';
import { env } from '../config/environment.js';
import { AppError } from '../middleware/errorHandler.js';
import * as timeMachineService from '../services/timeMachineService.js';
import { sendSuccess } from '../utils/apiResponse.js';

export async function getSnapshots(_req: Request, res: Response, next: NextFunction) {
  try {
    const data = await timeMachineService.getTimeMachineSnapshots();
    return sendSuccess(res, data);
  } catch (err) {
    return next(err);
  }
}

export async function simulate(req: Request, res: Response, next: NextFunction) {
  try {
    const result = timeMachineService.runDeterministicSimulation({
      resolutionRatePct: req.body.resolutionRatePct,
      avgResolutionHours: req.body.avgResolutionHours,
      participationMultiplier: req.body.participationMultiplier,
      newReportsPerWeek: req.body.newReportsPerWeek,
    });

    let saved = null;
    if (req.body.save) {
      if (!req.user) {
        throw new AppError(401, 'UNAUTHORIZED', 'Sign in to save simulation scenarios.');
      }
      if (!env.isDatabaseConfigured) {
        throw new AppError(503, 'DATABASE_UNAVAILABLE', 'Database is not configured.');
      }
      saved = await timeMachineService.saveScenario(
        req.user.id,
        req.body.name ?? 'Custom Scenario',
        result.inputs,
        result.outcomes
      );
    }

    return sendSuccess(res, { ...result, saved });
  } catch (err) {
    return next(err);
  }
}

export async function listScenarios(req: Request, res: Response, next: NextFunction) {
  try {
    const scenarios = await timeMachineService.listUserScenarios(req.user!.id);
    return sendSuccess(res, { scenarios });
  } catch (err) {
    return next(err);
  }
}

export async function deleteScenario(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await timeMachineService.deleteUserScenario(req.params.id, req.user!.id);
    return sendSuccess(res, result);
  } catch (err) {
    return next(err);
  }
}
