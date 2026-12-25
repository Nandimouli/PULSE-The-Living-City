import type { DemoCivicMarker, IssueCategory } from '../types/pulse';

export interface ScenarioConfig {
  id: string;
  label: string;
  neighborhoodId: string; // 'all' or PilotNeighborhood.id
  categories: IssueCategory[];
  coveragePct: number; // 0..100
  responseHours: number; // 6..168
  participationFactor: number; // 0.5..2.5
}

export interface ScenarioOutcome {
  config: ScenarioConfig;
  isDemoData: boolean;
  totalReports: number;
  baselineUnresolved: number;
  matchingUnresolved: number;
  estimatedResolved: number;
  projectedUnresolved: number;
  unresolvedReductionPct: number;
  baselineHealthIndex: number;
  projectedHealthIndex: number;
  healthImprovement: number;
  affectedReportIds: string[];
  affectedNeighborhoodNames: string[];
  categoryBreakdown: Array<{
    category: IssueCategory;
    beforeUnresolved: number;
    afterUnresolved: number;
  }>;
  assumptions: string[];
  limitations: string[];
}

export const PRESET_SCENARIOS: Array<{
  id: string;
  title: string;
  subtitle: string;
  config: Omit<ScenarioConfig, 'id' | 'label'>;
}> = [
  {
    id: 'potholes',
    title: 'Repair All Potholes',
    subtitle: 'Resolve 100% of Road Issues in selected area',
    config: {
      neighborhoodId: 'all',
      categories: ['road'],
      coveragePct: 100,
      responseHours: 24,
      participationFactor: 1.2,
    },
  },
  {
    id: 'streetlights',
    title: 'Restore Streetlights',
    subtitle: 'Fix 100% of Street Lighting outages',
    config: {
      neighborhoodId: 'rk-beach',
      categories: ['lighting'],
      coveragePct: 100,
      responseHours: 18,
      participationFactor: 1.3,
    },
  },
  {
    id: 'waste',
    title: 'Clear Waste Collection',
    subtitle: 'Resolve Garbage & Sanitation backlog',
    config: {
      neighborhoodId: 'dwaraka-nagar',
      categories: ['sanitation'],
      coveragePct: 90,
      responseHours: 24,
      participationFactor: 1.2,
    },
  },
  {
    id: 'drainage',
    title: 'Address Drainage & Water',
    subtitle: 'Clear Water & Drainage bottlenecks',
    config: {
      neighborhoodId: 'mvp-colony',
      categories: ['water'],
      coveragePct: 95,
      responseHours: 30,
      participationFactor: 1.1,
    },
  },
  {
    id: 'multi',
    title: 'Multi-Sector City Sprint',
    subtitle: 'Resolve Road, Lighting & Sanitation together',
    config: {
      neighborhoodId: 'all',
      categories: ['road', 'lighting', 'sanitation'],
      coveragePct: 85,
      responseHours: 24,
      participationFactor: 1.5,
    },
  },
];

function computeExperimentalHealth(
  totalReports: number,
  resolvedReports: number,
  responseHours: number,
  participationFactor: number
): number {
  const resolutionRate = totalReports > 0 ? (resolvedReports / totalReports) * 100 : 75;
  const responseScore = Math.max(0, Math.min(100, 100 - responseHours * 0.45));
  const participationScore = Math.min(100, Math.max(0, participationFactor * 42));
  const score = resolutionRate * 0.5 + responseScore * 0.3 + participationScore * 0.2;
  return Number(Math.max(0, Math.min(100, score)).toFixed(1));
}

/**
 * Pure, deterministic What-If calculation engine.
 * Never mutates input arrays or live civic records.
 */
export function runDeterministicWhatIf(
  reports: DemoCivicMarker[],
  config: ScenarioConfig,
  isDemoData: boolean,
  neighborhoodNamesById: Record<string, string>
): ScenarioOutcome {
  const totalReports = reports.length;
  const baselineResolved = reports.filter((r) => r.status === 'resolved').length;
  const unresolvedList = reports.filter((r) => r.status !== 'resolved');

  const matching = unresolvedList.filter((r) => {
    const nbMatch =
      config.neighborhoodId === 'all' || r.neighborhoodId === config.neighborhoodId;
    const catMatch =
      config.categories.length === 0 || config.categories.includes(r.category);
    return nbMatch && catMatch;
  });

  const estimatedResolved = Math.round(matching.length * (config.coveragePct / 100));
  const affectedIds = matching.slice(0, estimatedResolved).map((r) => r.id);
  const affectedSet = new Set(affectedIds);

  const baselineUnresolved = unresolvedList.length;
  const projectedUnresolved = Math.max(0, baselineUnresolved - estimatedResolved);
  const unresolvedReductionPct =
    baselineUnresolved > 0 ? Math.round((estimatedResolved / baselineUnresolved) * 100) : 0;

  const baselineHealthIndex = computeExperimentalHealth(
    totalReports,
    baselineResolved,
    48,
    1.0
  );
  const projectedHealthIndex = computeExperimentalHealth(
    totalReports,
    baselineResolved + estimatedResolved,
    config.responseHours,
    config.participationFactor
  );
  const healthImprovement = Number((projectedHealthIndex - baselineHealthIndex).toFixed(1));

  const affectedNbSet = new Set<string>();
  matching.slice(0, estimatedResolved).forEach((r) => {
    affectedNbSet.add(neighborhoodNamesById[r.neighborhoodId] ?? r.neighborhoodId);
  });

  const allCategories: IssueCategory[] = [
    'road',
    'lighting',
    'sanitation',
    'water',
    'traffic',
    'infrastructure',
    'environment',
  ];

  const categoryBreakdown = allCategories.map((cat) => {
    const before = unresolvedList.filter((r) => r.category === cat).length;
    const after = unresolvedList.filter(
      (r) => r.category === cat && !affectedSet.has(r.id)
    ).length;
    return { category: cat, beforeUnresolved: before, afterUnresolved: after };
  });

  return {
    config,
    isDemoData,
    totalReports,
    baselineUnresolved,
    matchingUnresolved: matching.length,
    estimatedResolved,
    projectedUnresolved,
    unresolvedReductionPct,
    baselineHealthIndex,
    projectedHealthIndex,
    healthImprovement,
    affectedReportIds: affectedIds,
    affectedNeighborhoodNames: Array.from(affectedNbSet),
    categoryBreakdown,
    assumptions: [
      `Resolution Coverage (${config.coveragePct}%) applies uniformly to matching open reports.`,
      `Baseline response time assumed at 48h vs. scenario target ${config.responseHours}h.`,
      'Health Index weights: 50% resolution rate, 30% response speed, 20% citizen participation.',
    ],
    limitations: [
      'Hypothetical estimate only; does not account for municipal budget, contractor capacity, or weather delays.',
      'Does not modify actual PostgreSQL civic records.',
      isDemoData
        ? 'Computed on clearly labelled demonstration markers because live DB records were unavailable.'
        : 'Computed on currently loaded public civic reports.',
    ],
  };
}
