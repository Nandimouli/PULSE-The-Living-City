import { query, withTransaction } from '../config/database.js';
import { AppError } from '../middleware/errorHandler.js';
import type { UserRole } from '../types/express.js';
import { generateReportCode, type ReportCategory, type ReportStatus } from '../utils/workflow.js';
import { deleteReportImage, uploadReportImage } from './storageService.js';

interface CreateReportInput {
  userId: string;
  title: string;
  description: string;
  category: ReportCategory;
  latitude: number;
  longitude: number;
  neighborhoodId?: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  file?: Express.Multer.File;
}

export async function createReport(input: CreateReportInput) {
  let uploadedMedia: { storagePath: string; mediaType: string } | null = null;

  if (input.file) {
    uploadedMedia = await uploadReportImage(input.userId, input.file);
  }

  const reportCode = generateReportCode();

  try {
    return await withTransaction(async (client) => {
      // Auto-resolve pilot neighborhood if not explicitly supplied
      let resolvedNeighborhoodId = input.neighborhoodId ?? null;
      if (!resolvedNeighborhoodId) {
        const nbRes = await client.query<{ id: string }>(
          `SELECT id FROM public.neighborhoods
           WHERE boundary IS NOT NULL
             AND ST_Covers(boundary, ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography)
           LIMIT 1`,
          [input.longitude, input.latitude]
        );
        resolvedNeighborhoodId = nbRes.rows[0]?.id ?? null;
      }

      const reportRes = await client.query(
        `INSERT INTO public.civic_reports (
           report_code, user_id, neighborhood_id, title, description, category,
           location, latitude, longitude, status, priority, visibility
         )
         VALUES (
           $1, $2, $3, $4, $5, $6,
           ST_SetSRID(ST_MakePoint($7, $8), 4326)::geography, $8, $7,
           'Submitted', $9, 'private'
         )
         RETURNING id, report_code, neighborhood_id, title, description, category,
                   latitude, longitude, status, priority, visibility, created_at`,
        [
          reportCode,
          input.userId,
          resolvedNeighborhoodId,
          input.title,
          input.description,
          input.category,
          input.longitude,
          input.latitude,
          input.priority,
        ]
      );

      const report = reportRes.rows[0];

      if (uploadedMedia) {
        await client.query(
          `INSERT INTO public.report_media (report_id, storage_path, media_type, is_approved)
           VALUES ($1, $2, $3, FALSE)`,
          [report.id, uploadedMedia.storagePath, uploadedMedia.mediaType]
        );
      }

      await client.query(
        `INSERT INTO public.report_events (report_id, actor_id, previous_status, new_status, event_description)
         VALUES ($1, $2, NULL, 'Submitted', 'Citizen submitted civic report')`,
        [report.id, input.userId]
      );

      await client.query(
        `INSERT INTO public.notifications (user_id, report_id, message)
         VALUES ($1, $2, $3)`,
        [
          input.userId,
          report.id,
          `Report ${report.report_code} submitted successfully and is awaiting review.`,
        ]
      );

      return report;
    });
  } catch (err) {
    if (uploadedMedia) {
      await deleteReportImage(uploadedMedia.storagePath);
    }
    throw err;
  }
}

export async function listReports(filters: {
  page: number;
  limit: number;
  category?: ReportCategory;
  status?: ReportStatus;
  neighborhoodId?: string;
  lat?: number;
  lng?: number;
  radiusMeters: number;
  sort: 'newest' | 'oldest' | 'most_confirmed' | 'recently_resolved';
  format: 'json' | 'geojson';
  requesterId?: string;
  requesterRole?: UserRole;
}) {
  const conditions: string[] = [];
  const params: unknown[] = [];
  let idx = 1;

  const isStaff = filters.requesterRole === 'moderator' || filters.requesterRole === 'admin';
  if (!isStaff) {
    if (filters.requesterId) {
      conditions.push(`(r.visibility = 'public' OR r.user_id = $${idx++})`);
      params.push(filters.requesterId);
    } else {
      conditions.push(`r.visibility = 'public'`);
    }
  }

  if (filters.category) {
    conditions.push(`r.category = $${idx++}`);
    params.push(filters.category);
  }
  if (filters.status) {
    conditions.push(`r.status = $${idx++}`);
    params.push(filters.status);
  }
  if (filters.sort === 'recently_resolved' && !filters.status) {
    conditions.push(`r.status = 'Resolved'`);
  }
  if (filters.neighborhoodId) {
    conditions.push(`r.neighborhood_id = $${idx++}`);
    params.push(filters.neighborhoodId);
  }
  if (filters.lat !== undefined && filters.lng !== undefined) {
    conditions.push(
      `ST_DWithin(r.location, ST_SetSRID(ST_MakePoint($${idx++}, $${idx++}), 4326)::geography, $${idx++})`
    );
    params.push(filters.lng, filters.lat, filters.radiusMeters);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const orderClause =
    filters.sort === 'oldest'
      ? 'r.created_at ASC'
      : filters.sort === 'most_confirmed'
        ? 'confirmation_count DESC, r.created_at DESC'
        : filters.sort === 'recently_resolved'
          ? 'COALESCE(r.resolved_at, r.updated_at) DESC'
          : 'r.created_at DESC';
  const offset = (filters.page - 1) * filters.limit;

  const result = await query(
    `SELECT
       r.id,
       r.report_code,
       r.neighborhood_id,
       n.name AS neighborhood_name,
       r.title,
       r.description,
       r.category,
       r.status,
       r.priority,
       r.visibility,
       r.latitude,
       r.longitude,
       r.created_at,
       r.updated_at,
       r.resolved_at,
       COUNT(DISTINCT c.id)::int AS confirmation_count,
       COUNT(DISTINCT cm.id)::int AS comment_count
     FROM public.civic_reports r
     LEFT JOIN public.neighborhoods n ON n.id = r.neighborhood_id
     LEFT JOIN public.report_confirmations c ON c.report_id = r.id
     LEFT JOIN public.report_comments cm ON cm.report_id = r.id
     ${whereClause}
     GROUP BY r.id, n.name
     ORDER BY ${orderClause}
     LIMIT $${idx++} OFFSET $${idx++}`,
    [...params, filters.limit, offset]
  );

  if (filters.format === 'geojson') {
    return {
      type: 'FeatureCollection',
      features: result.rows.map((row) => ({
        type: 'Feature',
        properties: {
          id: row.id,
          reportCode: row.report_code,
          title: row.title,
          description: row.description,
          category: row.category,
          status: row.status,
          priority: row.priority,
          neighborhoodName: row.neighborhood_name,
          confirmations: row.confirmation_count,
          createdAt: row.created_at,
        },
        geometry: {
          type: 'Point',
          coordinates: [row.longitude, row.latitude],
        },
      })),
    };
  }

  return {
    items: result.rows,
    page: filters.page,
    limit: filters.limit,
  };
}

export async function getNearbyReports(lat: number, lng: number, radiusMeters: number) {
  const result = await query(
    `SELECT
       id,
       report_code,
       title,
       category,
       status,
       latitude,
       longitude,
       ROUND(ST_Distance(location, ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography)::numeric, 1) AS distance_meters,
       created_at
     FROM public.civic_reports
     WHERE visibility = 'public'
       AND ST_DWithin(location, ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography, $3)
     ORDER BY distance_meters ASC
     LIMIT 25`,
    [lng, lat, radiusMeters]
  );
  return result.rows;
}

export async function getReportById(
  id: string,
  requesterId?: string,
  requesterRole?: UserRole
) {
  const res = await query(
    `SELECT
       r.id, r.report_code, r.user_id, r.neighborhood_id, n.name AS neighborhood_name,
       r.title, r.description, r.category, r.status, r.priority, r.visibility,
       r.latitude, r.longitude, r.created_at, r.updated_at, r.resolved_at,
       COUNT(DISTINCT c.id)::int AS confirmation_count
     FROM public.civic_reports r
     LEFT JOIN public.neighborhoods n ON n.id = r.neighborhood_id
     LEFT JOIN public.report_confirmations c ON c.report_id = r.id
     WHERE r.id = $1
     GROUP BY r.id, n.name`,
    [id]
  );

  if (res.rows.length === 0) {
    throw new AppError(404, 'REPORT_NOT_FOUND', 'Civic report not found.');
  }

  const report = res.rows[0];
  const isStaff = requesterRole === 'moderator' || requesterRole === 'admin';
  const isOwner = requesterId === report.user_id;

  if (report.visibility !== 'public' && !isStaff && !isOwner) {
    throw new AppError(403, 'FORBIDDEN', 'You do not have access to this private report.');
  }

  // Strip internal user_id from public responses unless owner/staff
  if (!isStaff && !isOwner) {
    delete report.user_id;
  }

  const eventsRes = await query(
    `SELECT id, previous_status, new_status, event_description, created_at
     FROM public.report_events
     WHERE report_id = $1
     ORDER BY created_at ASC`,
    [id]
  );

  return {
    ...report,
    events: eventsRes.rows,
  };
}

export async function getReportByTrackingCode(
  reportCode: string,
  requesterId?: string,
  requesterRole?: UserRole
) {
  const res = await query<{ id: string }>(
    `SELECT id FROM public.civic_reports WHERE report_code = $1`,
    [reportCode]
  );
  if (res.rows.length === 0) {
    throw new AppError(404, 'REPORT_NOT_FOUND', 'No report found with that tracking code.');
  }
  return getReportById(res.rows[0].id, requesterId, requesterRole);
}

export async function updateOwnReport(
  id: string,
  userId: string,
  updates: { title?: string; description?: string; category?: ReportCategory }
) {
  const existing = await query<{ user_id: string; status: ReportStatus }>(
    `SELECT user_id, status FROM public.civic_reports WHERE id = $1`,
    [id]
  );

  if (existing.rows.length === 0) {
    throw new AppError(404, 'REPORT_NOT_FOUND', 'Civic report not found.');
  }

  const row = existing.rows[0];
  if (row.user_id !== userId) {
    throw new AppError(403, 'FORBIDDEN', 'You can only edit your own reports.');
  }
  if (row.status !== 'Submitted') {
    throw new AppError(
      400,
      'REPORT_LOCKED',
      'Reports can only be edited while in Submitted status.'
    );
  }

  const fields: string[] = [];
  const params: unknown[] = [];
  let idx = 1;

  if (updates.title !== undefined) {
    fields.push(`title = $${idx++}`);
    params.push(updates.title);
  }
  if (updates.description !== undefined) {
    fields.push(`description = $${idx++}`);
    params.push(updates.description);
  }
  if (updates.category !== undefined) {
    fields.push(`category = $${idx++}`);
    params.push(updates.category);
  }

  params.push(id);
  const updated = await query(
    `UPDATE public.civic_reports SET ${fields.join(', ')}
     WHERE id = $${idx}
     RETURNING id, report_code, title, description, category, status, updated_at`,
    params
  );

  return updated.rows[0];
}

export async function confirmReport(reportId: string, userId: string) {
  const existing = await query(`SELECT id FROM public.civic_reports WHERE id = $1`, [reportId]);
  if (existing.rows.length === 0) {
    throw new AppError(404, 'REPORT_NOT_FOUND', 'Civic report not found.');
  }

  const inserted = await query(
    `INSERT INTO public.report_confirmations (report_id, user_id)
     VALUES ($1, $2)
     ON CONFLICT (report_id, user_id) DO NOTHING
     RETURNING id`,
    [reportId, userId]
  );

  const countRes = await query<{ count: number }>(
    `SELECT COUNT(*)::int AS count FROM public.report_confirmations WHERE report_id = $1`,
    [reportId]
  );

  return {
    confirmed: inserted.rows.length > 0,
    alreadyConfirmed: inserted.rows.length === 0,
    confirmationCount: countRes.rows[0]?.count ?? 0,
  };
}

export async function unconfirmReport(reportId: string, userId: string) {
  await query(
    `DELETE FROM public.report_confirmations WHERE report_id = $1 AND user_id = $2`,
    [reportId, userId]
  );

  const countRes = await query<{ count: number }>(
    `SELECT COUNT(*)::int AS count FROM public.report_confirmations WHERE report_id = $1`,
    [reportId]
  );

  return {
    confirmed: false,
    confirmationCount: countRes.rows[0]?.count ?? 0,
  };
}

export async function addComment(reportId: string, userId: string, comment: string) {
  const existing = await query(`SELECT id FROM public.civic_reports WHERE id = $1`, [reportId]);
  if (existing.rows.length === 0) {
    throw new AppError(404, 'REPORT_NOT_FOUND', 'Civic report not found.');
  }

  const res = await query(
    `INSERT INTO public.report_comments (report_id, user_id, comment)
     VALUES ($1, $2, $3)
     RETURNING id, report_id, comment, created_at`,
    [reportId, userId, comment]
  );
  return res.rows[0];
}

export async function listComments(reportId: string) {
  const res = await query(
    `SELECT c.id, c.report_id, c.user_id, c.comment, c.is_flagged, c.created_at, c.updated_at, p.full_name AS author_name
     FROM public.report_comments c
     JOIN public.profiles p ON p.id = c.user_id
     WHERE c.report_id = $1
     ORDER BY c.created_at ASC`,
    [reportId]
  );
  return res.rows;
}

export async function updateComment(
  reportId: string,
  commentId: string,
  userId: string,
  comment: string
) {
  const res = await query(
    `UPDATE public.report_comments
     SET comment = $1
     WHERE id = $2 AND report_id = $3 AND user_id = $4
     RETURNING id, report_id, comment, created_at, updated_at`,
    [comment, commentId, reportId, userId]
  );
  if (res.rows.length === 0) {
    throw new AppError(404, 'COMMENT_NOT_FOUND', 'Comment not found or not owned by you.');
  }
  return res.rows[0];
}

export async function deleteComment(
  reportId: string,
  commentId: string,
  userId: string,
  role: UserRole
) {
  const isStaff = role === 'moderator' || role === 'admin';
  const res = isStaff
    ? await query(
        `DELETE FROM public.report_comments WHERE id = $1 AND report_id = $2 RETURNING id`,
        [commentId, reportId]
      )
    : await query(
        `DELETE FROM public.report_comments WHERE id = $1 AND report_id = $2 AND user_id = $3 RETURNING id`,
        [commentId, reportId, userId]
      );

  if (res.rows.length === 0) {
    throw new AppError(404, 'COMMENT_NOT_FOUND', 'Comment not found or unauthorized.');
  }
  return { deleted: true, id: commentId };
}

export async function flagComment(commentId: string, reporterId: string, reason: string) {
  await query(
    `INSERT INTO public.comment_flags (comment_id, reporter_id, reason)
     VALUES ($1, $2, $3)
     ON CONFLICT (comment_id, reporter_id) DO NOTHING`,
    [commentId, reporterId, reason]
  );
  await query(`UPDATE public.report_comments SET is_flagged = TRUE WHERE id = $1`, [commentId]);
  return { flagged: true };
}

export async function followReport(reportId: string, userId: string) {
  await query(
    `INSERT INTO public.report_follows (report_id, user_id)
     VALUES ($1, $2)
     ON CONFLICT (report_id, user_id) DO NOTHING`,
    [reportId, userId]
  );
  return { following: true };
}

export async function unfollowReport(reportId: string, userId: string) {
  await query(`DELETE FROM public.report_follows WHERE report_id = $1 AND user_id = $2`, [
    reportId,
    userId,
  ]);
  return { following: false };
}
