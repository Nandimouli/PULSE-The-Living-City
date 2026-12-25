import { query } from '../config/database.js';
import { env } from '../config/environment.js';
import { AppError } from '../middleware/errorHandler.js';

export interface SimulationInput {
  resolutionRatePct: number;
  avgResolutionHours: number;
  participationMultiplier: number;
  newReportsPerWeek: number;
}

export function runDeterministicSimulation(input: SimulationInput) {
  const resolutionScore = Math.min(100, Math.max(0, input.resolutionRatePct));
  const responseScore = Math.max(0, Math.min(100, 100 - input.avgResolutionHours * 0.6));
  const participationScore = Math.min(100, Math.max(0, input.participationMultiplier * 45));
  const loadPenalty = Math.min(25, input.newReportsPerWeek * 0.25);

  const simulatedHealthScore = Number(
    Math.max(
      0,
      Math.min(
        100,
        resolutionScore * 0.4 +
          responseScore * 0.3 +
          participationScore * 0.2 +
          (100 - loadPenalty) * 0.1
      )
    ).toFixed(1)
  );

  const projectedWeeklyResolved = Math.round(
    (input.newReportsPerWeek * input.resolutionRatePct) / 100
  );

  return {
    isSimulation: true,
    disclaimer:
      'Deterministic what-if simulation based on user-selected assumptions; not a verified prediction.',
    inputs: input,
    outcomes: {
      simulatedHealthScore,
      projectedWeeklyResolved,
      projectedBacklogDelta: input.newReportsPerWeek - projectedWeeklyResolved,
    },
    limitations: [
      'Assumes uniform resolution capacity across all Visakhapatnam corridors.',
      'Does not model seasonal monsoon spikes or external municipal budgets.',
    ],
  };
}

export async function getTimeMachineSnapshots() {
  if (!env.isDatabaseConfigured) {
    return { databaseConnected: false, snapshots: [] };
  }

  const res = await query<{
    date: string;
    total_reports: number;
    resolved_reports: number;
    unresolved_reports: number;
  }>(
    `SELECT
       TO_CHAR(DATE_TRUNC('day', created_at), 'YYYY-MM-DD') AS date,
       COUNT(*)::int AS total_reports,
       COUNT(*) FILTER (WHERE LOWER(status) = 'resolved')::int AS resolved_reports,
       COUNT(*) FILTER (WHERE LOWER(status) NOT IN ('resolved', 'rejected', 'duplicate'))::int AS unresolved_reports
     FROM public.civic_reports
     WHERE visibility = 'public'
     GROUP BY DATE_TRUNC('day', created_at)
     ORDER BY DATE_TRUNC('day', created_at) ASC
     LIMIT 60`
  );

  return { databaseConnected: true, snapshots: res.rows };
}

export async function getTimeMachineStateByDate(dateStr: string, neighborhoodSlug?: string) {
  if (!env.isDatabaseConfigured) {
    return { databaseConnected: false, date: dateStr, reports: [], summary: null };
  }

  const params: unknown[] = [dateStr];
  let nbClause = '';
  if (neighborhoodSlug && neighborhoodSlug !== 'all') {
    params.push(neighborhoodSlug);
    nbClause = `AND n.slug = $${params.length}`;
  }

  const reportsRes = await query<{
    id: string;
    report_code: string;
    title: string;
    category: string;
    status: string;
    created_at: string;
    resolved_at: string | null;
    neighborhood_name: string | null;
    neighborhood_slug: string | null;
    lat: number;
    lng: number;
    media_path: string | null;
  }>(
    `SELECT r.id, r.report_code, r.title, r.category, r.status,
            r.created_at, r.resolved_at,
            n.name AS neighborhood_name, n.slug AS neighborhood_slug,
            ST_Y(r.location::geometry) AS lat,
            ST_X(r.location::geometry) AS lng,
            (SELECT m.storage_path FROM public.report_media m WHERE m.report_id = r.id ORDER BY m.created_at ASC LIMIT 1) AS media_path
     FROM public.civic_reports r
     LEFT JOIN public.neighborhoods n ON n.id = r.neighborhood_id
     WHERE r.visibility = 'public'
       AND DATE(r.created_at) <= $1::date
       ${nbClause}
     ORDER BY r.created_at DESC
     LIMIT 80`,
    params
  );

  const reports = reportsRes.rows.map((r) => {
    const resolvedOnOrBefore =
      r.resolved_at && r.resolved_at.slice(0, 10) <= dateStr;
    return {
      id: r.id,
      reportCode: r.report_code,
      title: r.title,
      category: r.category,
      historicalStatus: resolvedOnOrBefore ? 'resolved' : 'active',
      currentStatus: r.status,
      neighborhoodName: r.neighborhood_name ?? 'Visakhapatnam',
      neighborhoodSlug: r.neighborhood_slug ?? 'rk-beach',
      lat: Number(r.lat),
      lng: Number(r.lng),
      createdAt: r.created_at,
      hasPhoto: Boolean(r.media_path),
    };
  });

  const resolvedCount = reports.filter((r) => r.historicalStatus === 'resolved').length;
  const unresolvedCount = reports.length - resolvedCount;

  return {
    databaseConnected: true,
    date: dateStr,
    summary: {
      totalReports: reports.length,
      resolvedReports: resolvedCount,
      unresolvedReports: unresolvedCount,
      resolutionRatePct: reports.length > 0 ? Math.round((resolvedCount / reports.length) * 100) : 0,
    },
    reports,
  };
}

export async function saveScenario(
  userId: string,
  name: string,
  input: SimulationInput,
  outcomes: Record<string, unknown>
) {
  const res = await query(
    `INSERT INTO public.city_scenarios (user_id, name, inputs, outcomes)
     VALUES ($1, $2, $3::jsonb, $4::jsonb)
     RETURNING id, name, inputs, outcomes, created_at`,
    [userId, name, JSON.stringify(input), JSON.stringify(outcomes)]
  );
  return res.rows[0];
}

export async function listUserScenarios(userId: string) {
  const res = await query(
    `SELECT id, name, inputs, outcomes, created_at
     FROM public.city_scenarios
     WHERE user_id = $1
     ORDER BY created_at DESC
     LIMIT 20`,
    [userId]
  );
  return res.rows;
}

export async function deleteUserScenario(scenarioId: string, userId: string) {
  const res = await query(
    `DELETE FROM public.city_scenarios WHERE id = $1 AND user_id = $2 RETURNING id`,
    [scenarioId, userId]
  );
  if (res.rows.length === 0) {
    throw new AppError(404, 'SCENARIO_NOT_FOUND', 'Saved scenario not found.');
  }
  return { deleted: true, id: scenarioId };
}
