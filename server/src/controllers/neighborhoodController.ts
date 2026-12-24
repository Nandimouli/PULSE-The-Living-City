import type { NextFunction, Request, Response } from 'express';
import * as neighborhoodService from '../services/neighborhoodService.js';
import { sendSuccess } from '../utils/apiResponse.js';

export async function getNeighborhoods(_req: Request, res: Response, next: NextFunction) {
  try {
    const neighborhoods = await neighborhoodService.listNeighborhoods();
    return sendSuccess(res, { neighborhoods });
  } catch (err) {
    return next(err);
  }
}

export async function getNeighborhoodById(req: Request, res: Response, next: NextFunction) {
  try {
    const neighborhood = await neighborhoodService.getNeighborhoodById(req.params.id);
    return sendSuccess(res, { neighborhood });
  } catch (err) {
    return next(err);
  }
}

export async function getNeighborhoodReports(req: Request, res: Response, next: NextFunction) {
  try {
    const reports = await neighborhoodService.getNeighborhoodReports(req.params.id);
    return sendSuccess(res, { reports });
  } catch (err) {
    return next(err);
  }
}
