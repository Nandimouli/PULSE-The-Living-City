import type { NextFunction, Request, Response } from 'express';
import * as environmentService from '../services/environmentService.js';
import * as intelligenceService from '../services/intelligenceService.js';
import { sendSuccess } from '../utils/apiResponse.js';

export async function getOverview(req: Request, res: Response, next: NextFunction) {
  try {
    const windowDays = Math.min(90, Math.max(7, Number(req.query.windowDays ?? 30)));
    const data = await intelligenceService.getIntelligenceOverview(windowDays);
    return sendSuccess(res, data);
  } catch (err) {
    return next(err);
  }
}

export async function getHealthIndex(req: Request, res: Response, next: NextFunction) {
  try {
    const windowDays = Math.min(90, Math.max(7, Number(req.query.windowDays ?? 30)));
    const data = await intelligenceService.getHealthIndex(windowDays);
    return sendSuccess(res, data);
  } catch (err) {
    return next(err);
  }
}

export async function getWeather(_req: Request, res: Response, next: NextFunction) {
  try {
    const data = await environmentService.getVizagWeather();
    return sendSuccess(res, data);
  } catch (err) {
    return next(err);
  }
}

export async function getAirQuality(_req: Request, res: Response, next: NextFunction) {
  try {
    const data = await environmentService.getVizagAirQuality();
    return sendSuccess(res, data);
  } catch (err) {
    return next(err);
  }
}

export async function getInsights(_req: Request, res: Response, next: NextFunction) {
  try {
    const data = await intelligenceService.getCityInsights();
    return sendSuccess(res, data);
  } catch (err) {
    return next(err);
  }
}

export async function getTrends(req: Request, res: Response, next: NextFunction) {
  try {
    const days = Math.min(60, Math.max(7, Number(req.query.days ?? 14)));
    const data = await intelligenceService.getTrends(days);
    return sendSuccess(res, data);
  } catch (err) {
    return next(err);
  }
}

export async function getNeighborhoods(_req: Request, res: Response, next: NextFunction) {
  try {
    const data = await intelligenceService.getNeighborhoodIntelligence();
    return sendSuccess(res, data);
  } catch (err) {
    return next(err);
  }
}

export async function getRadar(_req: Request, res: Response, next: NextFunction) {
  try {
    const data = await intelligenceService.getRadarTelemetry();
    return sendSuccess(res, data);
  } catch (err) {
    return next(err);
  }
}
