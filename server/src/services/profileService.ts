import { query } from '../config/database.js';
import { AppError } from '../middleware/errorHandler.js';

export async function getProfileById(userId: string) {
  const result = await query(
    `SELECT id, full_name, avatar_url, role, created_at, updated_at
     FROM public.profiles
     WHERE id = $1`,
    [userId]
  );

  if (result.rows.length === 0) {
    throw new AppError(404, 'PROFILE_NOT_FOUND', 'User profile not found.');
  }
  return result.rows[0];
}

export async function updateProfileById(
  userId: string,
  updates: { full_name?: string; avatar_url?: string | null }
) {
  const fields: string[] = [];
  const values: unknown[] = [];
  let idx = 1;

  if (updates.full_name !== undefined) {
    fields.push(`full_name = $${idx++}`);
    values.push(updates.full_name);
  }
  if (updates.avatar_url !== undefined) {
    fields.push(`avatar_url = $${idx++}`);
    values.push(updates.avatar_url);
  }

  values.push(userId);
  const result = await query(
    `UPDATE public.profiles
     SET ${fields.join(', ')}
     WHERE id = $${idx}
     RETURNING id, full_name, avatar_url, role, created_at, updated_at`,
    values
  );

  if (result.rows.length === 0) {
    throw new AppError(404, 'PROFILE_NOT_FOUND', 'User profile not found.');
  }
  return result.rows[0];
}

export async function getImpactPassport(userId: string) {
  const [reportsRes, confirmationsRes, commentsRes, followsRes] = await Promise.all([
    query<{
      total_submitted: number;
      verified_count: number;
      resolved_count: number;
    }>(
      `SELECT
         COUNT(*) FILTER (WHERE status NOT IN ('Rejected', 'Duplicate'))::int AS total_submitted,
         COUNT(*) FILTER (WHERE status IN ('Verified', 'Assigned', 'In Progress', 'Resolved'))::int AS verified_count,
         COUNT(*) FILTER (WHERE status = 'Resolved')::int AS resolved_count
       FROM public.civic_reports
       WHERE user_id = $1`,
      [userId]
    ),
    query<{ count: number }>(
      `SELECT COUNT(*)::int AS count FROM public.report_confirmations WHERE user_id = $1`,
      [userId]
    ),
    query<{ count: number }>(
      `SELECT COUNT(*)::int AS count FROM public.report_comments WHERE user_id = $1`,
      [userId]
    ),
    query<{ count: number }>(
      `SELECT COUNT(*)::int AS count FROM public.report_follows WHERE user_id = $1`,
      [userId]
    ),
  ]);

  const stats = reportsRes.rows[0] ?? {
    total_submitted: 0,
    verified_count: 0,
    resolved_count: 0,
  };
  const confirmationsGiven = confirmationsRes.rows[0]?.count ?? 0;
  const commentsCount = commentsRes.rows[0]?.count ?? 0;
  const followsCount = followsRes.rows[0]?.count ?? 0;
  const communityContributions = confirmationsGiven + commentsCount + followsCount;

  const badges = [
    {
      id: 'first-report',
      label: 'First Report',
      earned: stats.total_submitted >= 1,
      criteria: 'Submit 1 valid civic report',
    },
    {
      id: 'community-observer',
      label: 'Community Observer',
      earned: confirmationsGiven >= 3,
      criteria: 'Confirm 3 public civic issues',
    },
    {
      id: 'civic-contributor',
      label: 'Civic Contributor',
      earned: stats.verified_count >= 3,
      criteria: 'Have 3 reports verified',
    },
    {
      id: 'neighborhood-helper',
      label: 'Neighborhood Helper',
      earned: communityContributions >= 5,
      criteria: '5+ confirmations, comments, or follows',
    },
    {
      id: 'resolution-contributor',
      label: 'Resolution Contributor',
      earned: stats.resolved_count >= 1,
      criteria: 'Contribute to 1 resolved issue',
    },
  ];

  return {
    totalSubmitted: stats.total_submitted,
    verifiedReports: stats.verified_count,
    resolvedReports: stats.resolved_count,
    confirmationsGiven,
    communityContributions,
    badges,
  };
}
