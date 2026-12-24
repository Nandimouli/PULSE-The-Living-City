import { query } from '../config/database.js';
import { env } from '../config/environment.js';
import { getVizagAirQuality, getVizagWeather } from './environmentService.js';

export interface HealthIndexResult {
  experimentalLabel: string;
  sufficientData: boolean;
  score: number | null;
  confidence: 'insufficient' | 'low' | 'medium' | 'high';
  dataCoveragePct: number;
  windowDays: number;
  computedAt: string;
  formulaDescription: string;
  indicators: {
    key: string;
    label: string;
    weight: number;
    value: number | null;
    unit: string;
    scoreContribution: number | null;
  }[];
}

export function computeCityHealthIndex(params: {
  totalPublic: number;
  resolvedCount: number;
  unresolvedCount: number;
  avgResolutionHours: number | null;
  aqi: number | null;
  confirmationsCount: number;
  windowDays?: number;
}): HealthIndexResult {
  const windowDays = params.windowDays ?? 30;
  const sufficientData = params.totalPublic >= 3;

  const resolutionRate =
    params.totalPublic > 0 ? (params.resolvedCount / params.totalPublic) * 100 : null;
  const unresolvedScore =
    params.totalPublic > 0
      ? Math.max(0, 100 - (params.unresolvedCount / Math.max(1, params.totalPublic)) * 100)
      : null;
  const responseScore =
    params.avgResolutionHours !== null
      ? Math.max(0, Math.min(100, 100 - params.avgResolutionHours * 0.6))
      : null;
  const aqiScore =
    params.aqi !== null ? Math.max(0, Math.min(100, 100 - (params.aqi / 300) * 100)) : null;
  const participationScore =
    params.totalPublic > 0
      ? Math.min(100, (params.confirmationsCount / Math.max(1, params.totalPublic)) * 25)
      : null;

  const indicators = [
    {
      key: 'resolution_rate',
      label: 'Civic Issue Resolution Rate',
      weight: 0.3,
      value: resolutionRate !== null ? Number(resolutionRate.toFixed(1)) : null,
      unit: '%',
      scoreContribution: resolutionRate !== null ? Number((resolutionRate * 0.3).toFixed(1)) : null,
    },
    {
      key: 'unresolved_burden',
      label: 'Unresolved Issue Burden',
      weight: 0.25,
      value: params.totalPublic > 0 ? params.unresolvedCount : null,
      unit: 'open',
      scoreContribution:
        unresolvedScore !== null ? Number((unresolvedScore * 0.25).toFixed(1)) : null,
    },
    {
      key: 'response_time',
      label: 'Average Resolution Time',
      weight: 0.2,
      value: params.avgResolutionHours !== null ? Number(params.avgResolutionHours.toFixed(1)) : null,
      unit: 'hrs',
      scoreContribution: responseScore !== null ? Number((responseScore * 0.2).toFixed(1)) : null,
    },
    {
      key: 'air_quality',
      label: 'Air Quality (US AQI)',
      weight: 0.15,
      value: params.aqi,
      unit: 'AQI',
      scoreContribution: aqiScore !== null ? Number((aqiScore * 0.15).toFixed(1)) : null,
    },
    {
      key: 'participation',
      label: 'Community Participation',
      weight: 0.1,
      value: params.totalPublic > 0 ? params.confirmationsCount : null,
      unit: 'confirms',
      scoreContribution:
        participationScore !== null ? Number((participationScore * 0.1).toFixed(1)) : null,
    },
  ];

  const availableIndicators = indicators.filter((i) => i.scoreContribution !== null);
  const dataCoveragePct = Number(((availableIndicators.length / indicators.length) * 100).toFixed(0));

  let score: number | null = null;
  if (sufficientData && availableIndicators.length > 0) {
    const totalWeight = availableIndicators.reduce((acc, i) => acc + i.weight, 0);
    const weightedSum = availableIndicators.reduce((acc, i) => acc + (i.scoreContribution ?? 0), 0);
    score = Number((weightedSum / totalWeight).toFixed(1));
  }

  const confidence: HealthIndexResult['confidence'] = !sufficientData
    ? 'insufficient'
    : params.totalPublic >= 25 && dataCoveragePct >= 80
      ? 'high'
      : params.totalPublic >= 10
        ? 'medium'
        : 'low';

  return {
    experimentalLabel: 'Experimental PULSE Metric (Not an Official Government Rating)',
    sufficientData,
    score,
    confidence,
    dataCoveragePct,
    windowDays,
    computedAt: new Date().toISOString(),
    formulaDescription:
      'Weighted composite of Resolution Rate (30%), Unresolved Burden (25%), Resolution Time (20%), Modeled US AQI (15%), and Community Participation (10%). Requires >= 3 public reports.',
    indicators,
  };
}

export async function getHealthIndex(windowDays = 30): Promise<HealthIndexResult> {
  const aq = await getVizagAirQuality();
  const aqi = aq.available ? aq.current?.aqi ?? null : null;

  if (!env.isDatabaseConfigured) {
    return computeCityHealthIndex({
      totalPublic: 0,
      resolvedCount: 0,
      unresolvedCount: 0,
      avgResolutionHours: null,
      aqi,
      confirmationsCount: 0,
      windowDays,
    });
  }

  const [reportStats, confirmStats] = await Promise.all([
    query<{
      total_public: number;
      resolved_count: number;
      unresolved_count: number;
      avg_hours: number | null;
    }>(
      `SELECT
         COUNT(*)::int AS total_public,
         COUNT(*) FILTER (WHERE status = 'Resolved')::int AS resolved_count,
         COUNT(*) FILTER (WHERE status IN ('Verified', 'Assigned', 'In Progress'))::int AS unresolved_count,
         AVG(EXTRACT(EPOCH FROM (resolved_at - created_at)) / 3600.0)
           FILTER (WHERE resolved_at IS NOT NULL)::float AS avg_hours
       FROM public.civic_reports
       WHERE visibility = 'public'
         AND created_at >= NOW() - ($1 || ' days')::interval`,
      [windowDays]
    ),
    query<{ count: number }>(
      `SELECT COUNT(*)::int AS count
       FROM public.report_confirmations c
       JOIN public.civic_reports r ON r.id = c.report_id
       WHERE r.visibility = 'public'
         AND c.created_at >= NOW() - ($1 || ' days')::interval`,
      [windowDays]
    ),
  ]);

  const row = reportStats.rows[0] ?? {
    total_public: 0,
    resolved_count: 0,
    unresolved_count: 0,
    avg_hours: null,
  };

  return computeCityHealthIndex({
    totalPublic: row.total_public,
    resolvedCount: row.resolved_count,
    unresolvedCount: row.unresolved_count,
    avgResolutionHours: row.avg_hours,
    aqi,
    confirmationsCount: confirmStats.rows[0]?.count ?? 0,
    windowDays,
  });
}

export async function getIntelligenceOverview(windowDays = 30) {
  const [weather, airQuality, healthIndex] = await Promise.all([
    getVizagWeather(),
    getVizagAirQuality(),
    getHealthIndex(windowDays),
  ]);

  if (!env.isDatabaseConfigured) {
    return {
      databaseConnected: false,
      windowDays,
      stats: {
        activeReports: 0,
        resolvedReports: 0,
        totalPublicReports: 0,
        totalParticipants: 0,
      },
      categoryDistribution: [],
      healthIndex,
      weather,
      airQuality,
      updatedAt: new Date().toISOString(),
    };
  }

  const [countsRes, participantsRes, catRes] = await Promise.all([
    query<{ active_reports: number; resolved_reports: number; total_public: number }>(
      `SELECT
         COUNT(*) FILTER (WHERE status IN ('Verified', 'Assigned', 'In Progress'))::int AS active_reports,
         COUNT(*) FILTER (WHERE status = 'Resolved')::int AS resolved_reports,
         COUNT(*)::int AS total_public
       FROM public.civic_reports
       WHERE visibility = 'public'`
    ),
    query<{ count: number }>(
      `SELECT COUNT(DISTINCT user_id)::int AS count FROM (
         SELECT user_id FROM public.civic_reports WHERE visibility = 'public'
         UNION
         SELECT user_id FROM public.report_confirmations
         UNION
         SELECT user_id FROM public.report_comments
       ) u`
    ),
    query<{ category: string; count: number }>(
      `SELECT category, COUNT(*)::int AS count
       FROM public.civic_reports
       WHERE visibility = 'public'
       GROUP BY category
       ORDER BY count DESC`
    ),
  ]);

  const counts = countsRes.rows[0] ?? {
    active_reports: 0,
    resolved_reports: 0,
    total_public: 0,
  };

  return {
    databaseConnected: true,
    windowDays,
    stats: {
      activeReports: counts.active_reports,
      resolvedReports: counts.resolved_reports,
      totalPublicReports: counts.total_public,
      totalParticipants: participantsRes.rows[0]?.count ?? 0,
    },
    categoryDistribution: catRes.rows,
    healthIndex,
    weather,
    airQuality,
    updatedAt: new Date().toISOString(),
  };
}

export async function getCityInsights() {
  if (!env.isDatabaseConfigured) {
    return {
      databaseConnected: false,
      insights: [],
      recommendations: [
        {
          id: 'rec-nearby',
          title: 'Check nearby reports before submitting',
          description: 'Review existing neighborhood markers to confirm issues rather than duplicating.',
        },
        {
          id: 'rec-follow',
          title: 'Follow local neighborhood updates',
          description: 'Enable notifications on reports in your corridor to track resolution milestones.',
        },
      ],
    };
  }

  const [topCatRes, topNbRes, trendRes] = await Promise.all([
    query<{ category: string; count: number }>(
      `SELECT category, COUNT(*)::int AS count
       FROM public.civic_reports WHERE visibility = 'public'
       GROUP BY category ORDER BY count DESC LIMIT 1`
    ),
    query<{ name: string; count: number }>(
      `SELECT n.name, COUNT(r.id)::int AS count
       FROM public.civic_reports r
       JOIN public.neighborhoods n ON n.id = r.neighborhood_id
       WHERE r.visibility = 'public'
       GROUP BY n.name ORDER BY count DESC LIMIT 1`
    ),
    query<{ current_7d: number; prev_7d: number }>(
      `SELECT
         COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '7 days')::int AS current_7d,
         COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '14 days' AND created_at < NOW() - INTERVAL '7 days')::int AS prev_7d
       FROM public.civic_reports WHERE visibility = 'public'`
    ),
  ]);

  const insights: {
    id: string;
    headline: string;
    comparisonPeriod: string;
    calculationMethod: string;
    supportingData: Record<string, unknown>;
  }[] = [];

  if (topCatRes.rows[0] && topCatRes.rows[0].count >= 3) {
    insights.push({
      id: 'top-category',
      headline: `'${topCatRes.rows[0].category}' is currently the most reported civic category (${topCatRes.rows[0].count} approved reports).`,
      comparisonPeriod: 'All approved public reports',
      calculationMethod: 'COUNT(*) grouped by category',
      supportingData: topCatRes.rows[0],
    });
  }

  if (topNbRes.rows[0] && topNbRes.rows[0].count >= 3) {
    insights.push({
      id: 'top-neighborhood',
      headline: `${topNbRes.rows[0].name} has the highest volume of approved community reports (${topNbRes.rows[0].count}).`,
      comparisonPeriod: 'All approved public reports',
      calculationMethod: 'COUNT(*) joined with pilot neighborhoods',
      supportingData: topNbRes.rows[0],
    });
  }

  const trend = trendRes.rows[0];
  if (trend && trend.prev_7d >= 3) {
    const pct = Math.round(((trend.current_7d - trend.prev_7d) / trend.prev_7d) * 100);
    const dir = pct >= 0 ? `increased by ${pct}%` : `decreased by ${Math.abs(pct)}%`;
    insights.push({
      id: 'weekly-volume',
      headline: `Approved civic reports ${dir} compared with the previous 7-day period.`,
      comparisonPeriod: 'Last 7 days vs prior 7 days',
      calculationMethod: '((current_7d - prev_7d) / prev_7d) * 100',
      supportingData: trend,
    });
  }

  return {
    databaseConnected: true,
    insights,
    recommendations: [
      {
        id: 'rec-nearby',
        title: 'Confirm nearby unresolved reports',
        description: 'Check existing pins within 500m before filing a new report to boost priority.',
      },
      {
        id: 'rec-follow',
        title: 'Follow neighborhood issues',
        description: 'Follow reports in your selected Visakhapatnam corridor for status alerts.',
      },
      {
        id: 'rec-missions',
        title: 'Join community verification drives',
        description: 'Participate in neighborhood audits and photo confirmations.',
      },
    ],
  };
}

export async function getTrends(days = 14) {
  if (!env.isDatabaseConfigured) {
    return { databaseConnected: false, days, series: [] };
  }

  const res = await query<{ day: string; submitted: number; resolved: number }>(
    `SELECT
       TO_CHAR(d::date, 'YYYY-MM-DD') AS day,
       COUNT(r.id) FILTER (WHERE r.created_at::date = d::date)::int AS submitted,
       COUNT(r.id) FILTER (WHERE r.resolved_at::date = d::date)::int AS resolved
     FROM generate_series(NOW()::date - ($1 || ' days')::interval, NOW()::date, '1 day') d
     LEFT JOIN public.civic_reports r ON r.visibility = 'public'
     GROUP BY d::date
     ORDER BY d::date ASC`,
    [days]
  );

  return { databaseConnected: true, days, series: res.rows };
}

export async function getNeighborhoodIntelligence() {
  if (!env.isDatabaseConfigured) {
    return { databaseConnected: false, neighborhoods: [] };
  }

  const res = await query(
    `SELECT
       n.id, n.slug, n.name, n.description,
       COUNT(r.id)::int AS total_reports,
       COUNT(r.id) FILTER (WHERE r.status IN ('Verified', 'Assigned', 'In Progress'))::int AS active_reports,
       COUNT(r.id) FILTER (WHERE r.status = 'Resolved')::int AS resolved_reports
     FROM public.neighborhoods n
     LEFT JOIN public.civic_reports r ON r.neighborhood_id = n.id AND r.visibility = 'public'
     GROUP BY n.id
     ORDER BY n.name ASC`
  );

  return {
    databaseConnected: true,
    environmentalScopeNote: 'Weather & Air Quality metrics are city-level Visakhapatnam estimates.',
    neighborhoods: res.rows.map((row) => ({
      ...row,
      resolutionRate:
        row.total_reports > 0
          ? Number(((row.resolved_reports / row.total_reports) * 100).toFixed(1))
          : null,
    })),
  };
}

export async function getRadarTelemetry() {
  const [weather, airQuality] = await Promise.all([
    getVizagWeather(),
    getVizagAirQuality(),
  ]);

  if (!env.isDatabaseConfigured) {
    return {
      databaseConnected: false,
      totalApproved: 0,
      resolvedCount: 0,
      byCategory: [],
      byNeighborhood: [],
      weather,
      airQuality,
      updatedAt: new Date().toISOString(),
    };
  }

  const [totalsRes, catRes, nbRes] = await Promise.all([
    query<{ total: number; resolved: number }>(
      `SELECT
         COUNT(*)::int AS total,
         COUNT(*) FILTER (WHERE status = 'Resolved')::int AS resolved
       FROM public.civic_reports WHERE visibility = 'public'`
    ),
    query<{ category: string; count: number }>(
      `SELECT category, COUNT(*)::int AS count
       FROM public.civic_reports WHERE visibility = 'public'
       GROUP BY category`
    ),
    query<{ id: string; slug: string; name: string; count: number }>(
      `SELECT n.id, n.slug, n.name, COUNT(r.id)::int AS count
       FROM public.neighborhoods n
       LEFT JOIN public.civic_reports r ON r.neighborhood_id = n.id AND r.visibility = 'public'
       GROUP BY n.id ORDER BY n.name ASC`
    ),
  ]);

  return {
    databaseConnected: true,
    totalApproved: totalsRes.rows[0]?.total ?? 0,
    resolvedCount: totalsRes.rows[0]?.resolved ?? 0,
    byCategory: catRes.rows,
    byNeighborhood: nbRes.rows,
    weather,
    airQuality,
    updatedAt: new Date().toISOString(),
  };
}
