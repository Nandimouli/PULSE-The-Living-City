import type { NextFunction, Request, Response } from 'express';
import * as notificationService from '../services/notificationService.js';
import { sendSuccess } from '../utils/apiResponse.js';

export async function listNotifications(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await notificationService.listUserNotifications(req.user!.id);
    return sendSuccess(res, data);
  } catch (err) {
    return next(err);
  }
}

export async function markRead(req: Request, res: Response, next: NextFunction) {
  try {
    const notification = await notificationService.markNotificationRead(
      req.params.id,
      req.user!.id
    );
    return sendSuccess(res, { notification });
  } catch (err) {
    return next(err);
  }
}

export async function markAllRead(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await notificationService.markAllNotificationsRead(req.user!.id);
    return sendSuccess(res, result);
  } catch (err) {
    return next(err);
  }
}
