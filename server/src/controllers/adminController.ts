import type { NextFunction, Request, Response } from 'express';
import * as adminService from '../services/adminService.js';
import { sendSuccess } from '../utils/apiResponse.js';
import type { ReportCategory, ReportStatus } from '../utils/workflow.js';

export async function getOverview(_req: Request, res: Response, next: NextFunction) {
  try {
    const overview = await adminService.getAdminOverview();
    return sendSuccess(res, { overview });
  } catch (err) {
    return next(err);
  }
}

export async function listAdminReports(req: Request, res: Response, next: NextFunction) {
  try {
    const reports = await adminService.listAdminReports({
      status: req.query.status as ReportStatus | undefined,
      category: req.query.category as ReportCategory | undefined,
      priority: req.query.priority as string | undefined,
      neighborhoodId: req.query.neighborhoodId as string | undefined,
      departmentId: req.query.departmentId as string | undefined,
      search: req.query.search as string | undefined,
    });
    return sendSuccess(res, { reports });
  } catch (err) {
    return next(err);
  }
}

export async function updateReportStatus(req: Request, res: Response, next: NextFunction) {
  try {
    const updated = await adminService.updateReportStatusByAdmin(
      req.params.id,
      req.user!.id,
      req.body.status,
      req.body.note,
      req.body.remarks
    );
    return sendSuccess(res, { report: updated });
  } catch (err) {
    return next(err);
  }
}

export async function assignReport(req: Request, res: Response, next: NextFunction) {
  try {
    const updated = await adminService.assignReportByAdmin(req.params.id, req.user!.id, {
      assigneeId: req.body.assigneeId,
      departmentId: req.body.departmentId,
      note: req.body.note,
    });
    return sendSuccess(res, { report: updated });
  } catch (err) {
    return next(err);
  }
}

export async function listDepartments(_req: Request, res: Response, next: NextFunction) {
  try {
    const departments = await adminService.listDepartmentsWithWorkload();
    return sendSuccess(res, { departments });
  } catch (err) {
    return next(err);
  }
}

export async function listCitizens(req: Request, res: Response, next: NextFunction) {
  try {
    const page = Number(req.query.page ?? 1);
    const limit = Number(req.query.limit ?? 20);
    const search = req.query.search as string | undefined;
    const data = await adminService.listCitizens(search, page, limit);
    return sendSuccess(res, data);
  } catch (err) {
    return next(err);
  }
}

export async function updateCitizenRole(req: Request, res: Response, next: NextFunction) {
  try {
    const profile = await adminService.updateCitizenRole(req.params.id, req.body.role);
    return sendSuccess(res, { profile });
  } catch (err) {
    return next(err);
  }
}

export async function getModerationQueue(_req: Request, res: Response, next: NextFunction) {
  try {
    const moderation = await adminService.getModerationQueue();
    return sendSuccess(res, moderation);
  } catch (err) {
    return next(err);
  }
}

export async function moderateComment(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await adminService.moderateComment(req.params.commentId, req.body.action);
    return sendSuccess(res, result);
  } catch (err) {
    return next(err);
  }
}

export async function getAnalytics(req: Request, res: Response, next: NextFunction) {
  try {
    const days = Math.min(90, Math.max(7, Number(req.query.days ?? 30)));
    const analytics = await adminService.getAdminAnalytics(days);
    return sendSuccess(res, { analytics });
  } catch (err) {
    return next(err);
  }
}

export async function listAnnouncements(_req: Request, res: Response, next: NextFunction) {
  try {
    const announcements = await adminService.listAnnouncements();
    return sendSuccess(res, { announcements });
  } catch (err) {
    return next(err);
  }
}

export async function publishAnnouncement(req: Request, res: Response, next: NextFunction) {
  try {
    const announcement = await adminService.publishAnnouncement(req.user!.id, req.body);
    return sendSuccess(res, { announcement }, 201);
  } catch (err) {
    return next(err);
  }
}

export async function getAuditLogs(_req: Request, res: Response, next: NextFunction) {
  try {
    const logs = await adminService.getAuditLogs();
    return sendSuccess(res, { logs });
  } catch (err) {
    return next(err);
  }
}
