import type { NextFunction, Request, Response } from 'express';
import * as reportService from '../services/reportService.js';
import { sendSuccess } from '../utils/apiResponse.js';
import type { ReportCategory, ReportStatus } from '../utils/workflow.js';

export async function createReport(req: Request, res: Response, next: NextFunction) {
  try {
    const report = await reportService.createReport({
      userId: req.user!.id,
      title: req.body.title,
      description: req.body.description,
      category: req.body.category,
      latitude: Number(req.body.latitude),
      longitude: Number(req.body.longitude),
      neighborhoodId: req.body.neighborhoodId,
      priority: req.body.priority ?? 'medium',
      file: req.file,
    });
    return sendSuccess(res, { report }, 201);
  } catch (err) {
    return next(err);
  }
}

export async function listReports(req: Request, res: Response, next: NextFunction) {
  try {
    const q = req.query as Record<string, unknown>;
    const result = await reportService.listReports({
      page: Number(q.page ?? 1),
      limit: Number(q.limit ?? 20),
      category: q.category as ReportCategory | undefined,
      status: q.status as ReportStatus | undefined,
      neighborhoodId: q.neighborhoodId as string | undefined,
      lat: q.lat !== undefined ? Number(q.lat) : undefined,
      lng: q.lng !== undefined ? Number(q.lng) : undefined,
      radiusMeters: Number(q.radiusMeters ?? 2000),
      sort:
        (q.sort as 'newest' | 'oldest' | 'most_confirmed' | 'recently_resolved') ?? 'newest',
      format: (q.format as 'json' | 'geojson') ?? 'json',
      requesterId: req.user?.id,
      requesterRole: req.user?.role,
    });
    return sendSuccess(res, result);
  } catch (err) {
    return next(err);
  }
}

export async function getNearbyReports(req: Request, res: Response, next: NextFunction) {
  try {
    const q = req.query as Record<string, unknown>;
    const reports = await reportService.getNearbyReports(
      Number(q.lat),
      Number(q.lng),
      Number(q.radiusMeters ?? 500)
    );
    return sendSuccess(res, { reports });
  } catch (err) {
    return next(err);
  }
}

export async function getReportById(req: Request, res: Response, next: NextFunction) {
  try {
    const report = await reportService.getReportById(
      req.params.id,
      req.user?.id,
      req.user?.role
    );
    return sendSuccess(res, { report });
  } catch (err) {
    return next(err);
  }
}

export async function getReportByTrackingCode(req: Request, res: Response, next: NextFunction) {
  try {
    const report = await reportService.getReportByTrackingCode(
      req.params.code,
      req.user?.id,
      req.user?.role
    );
    return sendSuccess(res, { report });
  } catch (err) {
    return next(err);
  }
}

export async function updateOwnReport(req: Request, res: Response, next: NextFunction) {
  try {
    const report = await reportService.updateOwnReport(req.params.id, req.user!.id, req.body);
    return sendSuccess(res, { report });
  } catch (err) {
    return next(err);
  }
}

export async function confirmReport(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await reportService.confirmReport(req.params.id, req.user!.id);
    return sendSuccess(res, result);
  } catch (err) {
    return next(err);
  }
}

export async function unconfirmReport(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await reportService.unconfirmReport(req.params.id, req.user!.id);
    return sendSuccess(res, result);
  } catch (err) {
    return next(err);
  }
}

export async function addComment(req: Request, res: Response, next: NextFunction) {
  try {
    const comment = await reportService.addComment(
      req.params.id,
      req.user!.id,
      req.body.comment
    );
    return sendSuccess(res, { comment }, 201);
  } catch (err) {
    return next(err);
  }
}

export async function listComments(req: Request, res: Response, next: NextFunction) {
  try {
    const comments = await reportService.listComments(req.params.id);
    return sendSuccess(res, { comments });
  } catch (err) {
    return next(err);
  }
}

export async function updateComment(req: Request, res: Response, next: NextFunction) {
  try {
    const comment = await reportService.updateComment(
      req.params.id,
      req.params.commentId,
      req.user!.id,
      req.body.comment
    );
    return sendSuccess(res, { comment });
  } catch (err) {
    return next(err);
  }
}

export async function deleteComment(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await reportService.deleteComment(
      req.params.id,
      req.params.commentId,
      req.user!.id,
      req.user!.role
    );
    return sendSuccess(res, result);
  } catch (err) {
    return next(err);
  }
}

export async function flagComment(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await reportService.flagComment(
      req.params.commentId,
      req.user!.id,
      req.body.reason
    );
    return sendSuccess(res, result);
  } catch (err) {
    return next(err);
  }
}

export async function followReport(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await reportService.followReport(req.params.id, req.user!.id);
    return sendSuccess(res, result);
  } catch (err) {
    return next(err);
  }
}

export async function unfollowReport(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await reportService.unfollowReport(req.params.id, req.user!.id);
    return sendSuccess(res, result);
  } catch (err) {
    return next(err);
  }
}
