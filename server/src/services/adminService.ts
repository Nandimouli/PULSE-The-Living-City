import { query, withTransaction } from '../config/database.js';
import { AppError } from '../middleware/errorHandler.js';
import type { UserRole } from '../types/express.js';
import {
  isValidStatusTransition,
  type ReportCategory,
  type ReportStatus,
} from '../utils/workflow.js';
import { getHealthIndex } from './intelligenceService.js';

export async function getAdminOverview() {
  const [citizensRes, reportsRes, neighborhoodsRes, engagementRes, healthIndex] =
    await Promise.all([
      query<{ total_citizens: number }>(`SELECT COUNT(*)::int AS total_citizens FROM public.profiles`),
      query<{
        total_reports: number;
        pending_reports: number;
        verified_reports: number;
        resolved_reports: number;
        critical_issues: number;
        avg_resolution_hours: number | null;
      }>(
        `SELECT
           COUNT(*)::int AS total_reports,
           COUNT(*) FILTER (WHERE status IN ('Submitted', 'Under Review'))::int AS pending_reports,
           COUNT(*) FILTER (WHERE status = 'Verified')::int AS verified_reports,
           COUNT(*) FILTER (WHERE status = 'Resolved')::int AS resolved_reports,
           COUNT(*) FILTER (WHERE priority = 'critical')::int AS critical_issues,
           AVG(EXTRACT(EPOCH FROM (resolved_at - created_at)) / 3600.0)
             FILTER (WHERE resolved_at IS NOT NULL)::float AS avg_resolution_hours
         FROM public.civic_reports`
      ),
      query<{ active_neighborhoods: number }>(
        `SELECT COUNT(DISTINCT neighborhood_id)::int AS active_neighborhoods
         FROM public.civic_reports
         WHERE neighborhood_id IS NOT NULL`
      ),
      query<{ confirmations: number; comments: number }>(
        `SELECT
           (SELECT COUNT(*)::int FROM public.report_confirmations) AS confirmations,
           (SELECT COUNT(*)::int FROM public.report_comments) AS comments`
      ),
      getHealthIndex(30),
    ]);

  const r = reportsRes.rows[0] ?? {
    total_reports: 0,
    pending_reports: 0,
    verified_reports: 0,
    resolved_reports: 0,
    critical_issues: 0,
    avg_resolution_hours: null,
  };

  return {
    totalCitizens: citizensRes.rows[0]?.total_citizens ?? 0,
    totalReports: r.total_reports,
    pendingReports: r.pending_reports,
    verifiedReports: r.verified_reports,
    resolvedReports: r.resolved_reports,
    criticalIssues: r.critical_issues,
    activeNeighborhoods: neighborhoodsRes.rows[0]?.active_neighborhoods ?? 0,
    avgResolutionHours:
      r.avg_resolution_hours !== null ? Number(r.avg_resolution_hours.toFixed(1)) : null,
    engagement: engagementRes.rows[0] ?? { confirmations: 0, comments: 0 },
    cityHealthIndex: healthIndex,
  };
}

export async function listAdminReports(filters?: {
  status?: ReportStatus;
  category?: ReportCategory;
  priority?: string;
  neighborhoodId?: string;
  departmentId?: string;
  search?: string;
}) {
  const conditions: string[] = [];
  const params: unknown[] = [];
  let idx = 1;

  if (filters?.status) {
    conditions.push(`r.status = $${idx++}`);
    params.push(filters.status);
  }
  if (filters?.category) {
    conditions.push(`r.category = $${idx++}`);
    params.push(filters.category);
  }
  if (filters?.priority) {
    conditions.push(`r.priority = $${idx++}`);
    params.push(filters.priority);
  }
  if (filters?.neighborhoodId) {
    conditions.push(`r.neighborhood_id = $${idx++}`);
    params.push(filters.neighborhoodId);
  }
  if (filters?.departmentId) {
    conditions.push(`r.department_id = $${idx++}`);
    params.push(filters.departmentId);
  }
  if (filters?.search) {
    conditions.push(`(r.title ILIKE $${idx} OR r.report_code ILIKE $${idx} OR r.description ILIKE $${idx})`);
    params.push(`%${filters.search}%`);
    idx++;
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  const result = await query(
    `SELECT
       r.id, r.report_code, r.user_id, p.full_name AS reporter_name,
       r.neighborhood_id, n.name AS neighborhood_name,
       r.department_id, d.name AS department_name,
       r.assigned_to, r.title, r.description, r.category,
       r.status, r.priority, r.visibility, r.admin_remarks,
       r.latitude, r.longitude,
       r.created_at, r.updated_at, r.resolved_at
     FROM public.civic_reports r
     JOIN public.profiles p ON p.id = r.user_id
     LEFT JOIN public.neighborhoods n ON n.id = r.neighborhood_id
     LEFT JOIN public.departments d ON d.id = r.department_id
     ${where}
     ORDER BY r.created_at DESC
     LIMIT 150`,
    params
  );

  return result.rows;
}

export async function updateReportStatusByAdmin(
  reportId: string,
  adminId: string,
  nextStatus: ReportStatus,
  note?: string,
  remarks?: string
) {
  return withTransaction(async (client) => {
    const existing = await client.query<{ status: ReportStatus; user_id: string }>(
      `SELECT status, user_id FROM public.civic_reports WHERE id = $1 FOR UPDATE`,
      [reportId]
    );

    if (existing.rows.length === 0) {
      throw new AppError(404, 'REPORT_NOT_FOUND', 'Civic report not found.');
    }

    const currentStatus = existing.rows[0].status;
    if (!isValidStatusTransition(currentStatus, nextStatus)) {
      throw new AppError(
        400,
        'INVALID_STATUS_TRANSITION',
        `Cannot transition report status from '${currentStatus}' to '${nextStatus}'.`
      );
    }

    const nextVisibility =
      nextStatus === 'Verified' ||
      nextStatus === 'Assigned' ||
      nextStatus === 'In Progress' ||
      nextStatus === 'Resolved'
        ? 'public'
        : 'private';

    const resolvedClause = nextStatus === 'Resolved' ? ', resolved_at = NOW()' : '';

    const updated = await client.query(
      `UPDATE public.civic_reports
       SET status = $1, visibility = $2, admin_remarks = COALESCE($3, admin_remarks) ${resolvedClause}
       WHERE id = $4
       RETURNING id, report_code, status, visibility, admin_remarks, updated_at, resolved_at`,
      [nextStatus, nextVisibility, remarks ?? note ?? null, reportId]
    );

    if (nextStatus === 'Verified') {
      await client.query(`UPDATE public.report_media SET is_approved = TRUE WHERE report_id = $1`, [
        reportId,
      ]);
    }

    await client.query(
      `INSERT INTO public.report_events (report_id, actor_id, previous_status, new_status, event_description)
       VALUES ($1, $2, $3, $4, $5)`,
      [
        reportId,
        adminId,
        currentStatus,
        nextStatus,
        note ?? `Status updated from ${currentStatus} to ${nextStatus}`,
      ]
    );

    await client.query(
      `INSERT INTO public.notifications (user_id, report_id, message)
       VALUES ($1, $2, $3)`,
      [
        existing.rows[0].user_id,
        reportId,
        `Your report status changed from ${currentStatus} to ${nextStatus}.`,
      ]
    );

    await client.query(
      `INSERT INTO public.notifications (user_id, report_id, message)
       SELECT f.user_id, $1, $2
       FROM public.report_follows f
       WHERE f.report_id = $1 AND f.user_id <> $3`,
      [
        reportId,
        `A report you follow changed status from ${currentStatus} to ${nextStatus}.`,
        existing.rows[0].user_id,
      ]
    );

    return updated.rows[0];
  });
}

export async function assignReportByAdmin(
  reportId: string,
  adminId: string,
  options: { assigneeId?: string; departmentId?: string; note?: string }
) {
  return withTransaction(async (client) => {
    const existing = await client.query<{ status: ReportStatus; user_id: string }>(
      `SELECT status, user_id FROM public.civic_reports WHERE id = $1 FOR UPDATE`,
      [reportId]
    );
    if (existing.rows.length === 0) {
      throw new AppError(404, 'REPORT_NOT_FOUND', 'Civic report not found.');
    }

    let departmentName = '';
    if (options.departmentId) {
      const deptRes = await client.query<{ name: string }>(
        `SELECT name FROM public.departments WHERE id = $1`,
        [options.departmentId]
      );
      if (deptRes.rows.length === 0) {
        throw new AppError(404, 'DEPARTMENT_NOT_FOUND', 'Department not found.');
      }
      departmentName = deptRes.rows[0].name;
    }

    const updated = await client.query(
      `UPDATE public.civic_reports
       SET assigned_to = COALESCE($1, assigned_to),
           department_id = COALESCE($2, department_id),
           status = 'Assigned',
           visibility = 'public'
       WHERE id = $3
       RETURNING id, report_code, assigned_to, department_id, status, updated_at`,
      [options.assigneeId ?? null, options.departmentId ?? null, reportId]
    );

    const desc =
      options.note ??
      (departmentName ? `Assigned to department: ${departmentName}` : `Report assigned`);

    await client.query(
      `INSERT INTO public.report_events (report_id, actor_id, previous_status, new_status, event_description)
       VALUES ($1, $2, $3, 'Assigned', $4)`,
      [reportId, adminId, existing.rows[0].status, desc]
    );

    await client.query(
      `INSERT INTO public.notifications (user_id, report_id, message)
       VALUES ($1, $2, $3)`,
      [
        existing.rows[0].user_id,
        reportId,
        departmentName
          ? `Your report has been assigned to ${departmentName}.`
          : 'Your report has been assigned for action.',
      ]
    );

    return updated.rows[0];
  });
}

export async function listDepartmentsWithWorkload() {
  const res = await query(
    `SELECT
       d.id, d.slug, d.name, d.description,
       COUNT(r.id)::int AS assigned_reports,
       COUNT(r.id) FILTER (WHERE r.status IN ('Submitted', 'Under Review', 'Verified', 'Assigned', 'In Progress'))::int AS pending_issues,
       COUNT(r.id) FILTER (WHERE r.status = 'Resolved')::int AS resolved_issues,
       AVG(EXTRACT(EPOCH FROM (r.resolved_at - r.created_at)) / 3600.0)
         FILTER (WHERE r.resolved_at IS NOT NULL)::float AS avg_resolution_hours
     FROM public.departments d
     LEFT JOIN public.civic_reports r ON r.department_id = d.id
     GROUP BY d.id
     ORDER BY d.name ASC`
  );
  return res.rows.map((row) => ({
    ...row,
    avgResolutionHours:
      row.avg_resolution_hours !== null ? Number(row.avg_resolution_hours.toFixed(1)) : null,
  }));
}

export async function listCitizens(search?: string, page = 1, limit = 20) {
  const offset = (page - 1) * limit;
  const params: unknown[] = [];
  let where = '';
  if (search) {
    where = `WHERE p.full_name ILIKE $1`;
    params.push(`%${search}%`);
  }

  const res = await query(
    `SELECT
       p.id, p.full_name, p.role, p.created_at,
       COUNT(DISTINCT r.id)::int AS total_reports,
       COUNT(DISTINCT r.id) FILTER (WHERE r.status IN ('Verified', 'Assigned', 'In Progress', 'Resolved'))::int AS verified_reports,
       COUNT(DISTINCT r.id) FILTER (WHERE r.status = 'Resolved')::int AS resolved_reports,
       COUNT(DISTINCT c.id)::int AS confirmations_given
     FROM public.profiles p
     LEFT JOIN public.civic_reports r ON r.user_id = p.id
     LEFT JOIN public.report_confirmations c ON c.user_id = p.id
     ${where}
     GROUP BY p.id
     ORDER BY p.created_at DESC
     LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
    [...params, limit, offset]
  );

  return { items: res.rows, page, limit };
}

export async function updateCitizenRole(targetUserId: string, role: UserRole) {
  const res = await query(
    `UPDATE public.profiles SET role = $1 WHERE id = $2 RETURNING id, full_name, role`,
    [role, targetUserId]
  );
  if (res.rows.length === 0) {
    throw new AppError(404, 'PROFILE_NOT_FOUND', 'User profile not found.');
  }
  return res.rows[0];
}

export async function getModerationQueue() {
  const [pendingReports, flaggedComments, duplicateReports] = await Promise.all([
    query(
      `SELECT id, report_code, title, category, priority, status, created_at
       FROM public.civic_reports
       WHERE status IN ('Submitted', 'Under Review')
       ORDER BY created_at ASC
       LIMIT 50`
    ),
    query(
      `SELECT
         c.id, c.report_id, r.report_code, c.comment, c.created_at,
         p.full_name AS author_name,
         COUNT(f.id)::int AS flag_count
       FROM public.report_comments c
       JOIN public.civic_reports r ON r.id = c.report_id
       JOIN public.profiles p ON p.id = c.user_id
       LEFT JOIN public.comment_flags f ON f.comment_id = c.id
       WHERE c.is_flagged = TRUE
       GROUP BY c.id, r.report_code, p.full_name
       ORDER BY c.created_at DESC`
    ),
    query(
      `SELECT id, report_code, title, category, status, created_at
       FROM public.civic_reports
       WHERE status = 'Duplicate'
       ORDER BY updated_at DESC
       LIMIT 30`
    ),
  ]);

  return {
    pendingReports: pendingReports.rows,
    flaggedComments: flaggedComments.rows,
    duplicateReports: duplicateReports.rows,
  };
}

export async function moderateComment(
  commentId: string,
  action: 'dismiss' | 'remove'
) {
  if (action === 'remove') {
    const res = await query(`DELETE FROM public.report_comments WHERE id = $1 RETURNING id`, [
      commentId,
    ]);
    if (res.rows.length === 0) throw new AppError(404, 'COMMENT_NOT_FOUND', 'Comment not found.');
    return { action: 'removed', id: commentId };
  }

  await query(`UPDATE public.report_comments SET is_flagged = FALSE WHERE id = $1`, [commentId]);
  await query(`DELETE FROM public.comment_flags WHERE comment_id = $1`, [commentId]);
  return { action: 'dismissed', id: commentId };
}

export async function getAdminAnalytics(days = 30) {
  const [byCategory, byNeighborhood, byStatus, byPriority, overTime, deptWorkload] =
    await Promise.all([
      query(
        `SELECT category, COUNT(*)::int AS count
         FROM public.civic_reports
         WHERE created_at >= NOW() - ($1 || ' days')::interval
         GROUP BY category`,
        [days]
      ),
      query(
        `SELECT COALESCE(n.name, 'Unassigned') AS neighborhood, COUNT(r.id)::int AS count
         FROM public.civic_reports r
         LEFT JOIN public.neighborhoods n ON n.id = r.neighborhood_id
         WHERE r.created_at >= NOW() - ($1 || ' days')::interval
         GROUP BY n.name`,
        [days]
      ),
      query(
        `SELECT status, COUNT(*)::int AS count
         FROM public.civic_reports
         WHERE created_at >= NOW() - ($1 || ' days')::interval
         GROUP BY status`,
        [days]
      ),
      query(
        `SELECT priority, COUNT(*)::int AS count
         FROM public.civic_reports
         WHERE created_at >= NOW() - ($1 || ' days')::interval
         GROUP BY priority`,
        [days]
      ),
      query(
        `SELECT TO_CHAR(d::date, 'YYYY-MM-DD') AS day,
                COUNT(r.id)::int AS count
         FROM generate_series(NOW()::date - ($1 || ' days')::interval, NOW()::date, '1 day') d
         LEFT JOIN public.civic_reports r ON r.created_at::date = d::date
         GROUP BY d::date ORDER BY d::date ASC`,
        [Math.min(30, days)]
      ),
      listDepartmentsWithWorkload(),
    ]);

  return {
    days,
    byCategory: byCategory.rows,
    byNeighborhood: byNeighborhood.rows,
    byStatus: byStatus.rows,
    byPriority: byPriority.rows,
    overTime: overTime.rows,
    departmentWorkload: deptWorkload,
  };
}

export async function publishAnnouncement(
  authorId: string,
  payload: { title: string; message: string; severity: 'info' | 'warning' | 'critical'; neighborhoodId?: string }
) {
  return withTransaction(async (client) => {
    const res = await client.query(
      `INSERT INTO public.city_announcements (author_id, neighborhood_id, title, message, severity)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, title, message, severity, neighborhood_id, created_at`,
      [authorId, payload.neighborhoodId ?? null, payload.title, payload.message, payload.severity]
    );

    // Fan out to registered profiles as notifications
    await client.query(
      `INSERT INTO public.notifications (user_id, report_id, message)
       SELECT id, NULL, $1 FROM public.profiles`,
      [`[${payload.severity.toUpperCase()}] ${payload.title}: ${payload.message}`]
    );

    return res.rows[0];
  });
}

export async function listAnnouncements() {
  const res = await query(
    `SELECT a.id, a.title, a.message, a.severity, a.created_at, n.name AS neighborhood_name
     FROM public.city_announcements a
     LEFT JOIN public.neighborhoods n ON n.id = a.neighborhood_id
     ORDER BY a.created_at DESC
     LIMIT 25`
  );
  return res.rows;
}

export async function getAuditLogs(limit = 50) {
  const result = await query(
    `SELECT
       e.id, e.report_id, r.report_code, e.actor_id, p.full_name AS actor_name,
       e.previous_status, e.new_status, e.event_description, e.created_at
     FROM public.report_events e
     JOIN public.civic_reports r ON r.id = e.report_id
     LEFT JOIN public.profiles p ON p.id = e.actor_id
     ORDER BY e.created_at DESC
     LIMIT $1`,
    [limit]
  );
  return result.rows;
}
