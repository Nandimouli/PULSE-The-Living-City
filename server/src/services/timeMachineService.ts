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

  const res = await query(
    `SELECT
       TO_CHAR(DATE_TRUNC('day', created_at), 'YYYY-MM-DD') AS date,
       COUNT(*)::int AS total_reports,
       COUNT(*) FILTER (WHERE status = 'Resolved')::int AS resolved_reports
     FROM public.civic_reports
     WHERE visibility = 'public'
     GROUP BY DATE_TRUNC('day', created_at)
     ORDER BY DATE_TRUNC('day', created_at) ASC
     LIMIT 60`
  );

  return { databaseConnected: true, snapshots: res.rows };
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
