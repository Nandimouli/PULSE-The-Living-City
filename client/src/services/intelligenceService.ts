import type { IssueCategory } from '../types/pulse';
import { apiRequest } from './apiClient';

export interface IntelligenceOverview {
  databaseConnected: boolean;
  windowDays: number;
  stats: {
    activeReports: number;
    resolvedReports: number;
    totalPublicReports: number;
    totalParticipants: number;
  };
  categoryDistribution: { category: string; count: number }[];
  healthIndex: {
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
  };
  weather: {
    available: boolean;
    city: string;
    source: string;
    observedAt: string | null;
    current: {
      temperatureC: number | null;
      feelsLikeC: number | null;
      humidity: number | null;
      windSpeedKmh: number | null;
      weatherCode: number | null;
      condition: string;
      rainProbability: number | null;
    } | null;
    hourly: { time: string; temperatureC: number; rainProbability: number }[];
    daily: { date: string; tempMaxC: number; tempMinC: number; rainProbabilityMax: number }[];
    error?: string;
  };
  airQuality: {
    available: boolean;
    city: string;
    source: string;
    standard: 'US AQI';
    isModeled: true;
    scopeNote: string;
    observedAt: string | null;
    current: {
      aqi: number | null;
      pm25: number | null;
      pm10: number | null;
      no2: number | null;
      o3: number | null;
      co: number | null;
      category: string;
    } | null;
    hourly: { time: string; aqi: number | null; pm25: number | null }[];
    error?: string;
  };
  updatedAt: string;
}

export interface CityInsightsResponse {
  databaseConnected: boolean;
  insights: {
    id: string;
    headline: string;
    comparisonPeriod: string;
    calculationMethod: string;
    supportingData: Record<string, unknown>;
  }[];
  recommendations: {
    id: string;
    title: string;
    description: string;
  }[];
}

export interface TrendSeriesResponse {
  databaseConnected: boolean;
  days: number;
  series: { day: string; submitted: number; resolved: number }[];
}

export interface NeighborhoodIntelligenceResponse {
  databaseConnected: boolean;
  environmentalScopeNote?: string;
  neighborhoods: {
    id: string;
    slug: string;
    name: string;
    description: string;
    total_reports: number;
    active_reports: number;
    resolved_reports: number;
    resolutionRate: number | null;
  }[];
}

export async function fetchIntelligenceOverview(windowDays = 30) {
  return apiRequest<IntelligenceOverview>(`/intelligence/overview?windowDays=${windowDays}`);
}

export async function fetchCityInsights() {
  return apiRequest<CityInsightsResponse>('/intelligence/insights');
}

export async function fetchTrends(days = 14) {
  return apiRequest<TrendSeriesResponse>(`/intelligence/trends?days=${days}`);
}

export async function fetchNeighborhoodIntelligence() {
  return apiRequest<NeighborhoodIntelligenceResponse>('/intelligence/neighborhoods');
}

export interface RadarTelemetryResponse {
  databaseConnected: boolean;
  totalApproved: number;
  resolvedCount: number;
  byCategory: { category: string; count: number }[];
  byNeighborhood: { id: string; slug: string; name: string; count: number }[];
  weather: IntelligenceOverview['weather'];
  airQuality: IntelligenceOverview['airQuality'];
  updatedAt: string;
}

export async function fetchRadarTelemetry() {
  return apiRequest<RadarTelemetryResponse>('/intelligence/radar');
}

export async function fetchTimeMachineSnapshots() {
  return apiRequest<{
    databaseConnected: boolean;
    snapshots: {
      date: string;
      total_reports: number;
      resolved_reports: number;
      unresolved_reports?: number;
    }[];
  }>('/time-machine/snapshots');
}

export interface TimeMachineDateState {
  databaseConnected: boolean;
  date: string;
  summary: {
    totalReports: number;
    resolvedReports: number;
    unresolvedReports: number;
    resolutionRatePct: number;
  } | null;
  reports: {
    id: string;
    reportCode: string;
    title: string;
    category: string;
    historicalStatus: 'resolved' | 'active';
    currentStatus: string;
    neighborhoodName: string;
    neighborhoodSlug: string;
    lat: number;
    lng: number;
    createdAt: string;
    hasPhoto: boolean;
  }[];
}

export async function fetchTimeMachineState(date: string, neighborhood?: string) {
  const qs = new URLSearchParams({ date });
  if (neighborhood && neighborhood !== 'all') qs.set('neighborhood', neighborhood);
  return apiRequest<TimeMachineDateState>(`/time-machine/state?${qs.toString()}`);
}

export async function runScenarioSimulation(payload: {
  resolutionRatePct: number;
  avgResolutionHours: number;
  participationMultiplier: number;
  newReportsPerWeek: number;
  name?: string;
  save?: boolean;
}) {
  return apiRequest<{
    isSimulation: boolean;
    disclaimer: string;
    inputs: typeof payload;
    outcomes: {
      simulatedHealthScore: number;
      projectedWeeklyResolved: number;
      projectedBacklogDelta: number;
    };
    limitations: string[];
  }>('/time-machine/simulate', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function aiCategorizeReport(title: string, description: string) {
  return apiRequest<{
    suggestedCategory: IssueCategory;
    confidence: 'low' | 'medium' | 'high';
    provider: string;
    matchedKeywords: string[];
    requiresUserApproval: boolean;
    note: string;
  }>('/ai/categorize', {
    method: 'POST',
    body: JSON.stringify({ title, description }),
  });
}

export async function aiImproveDescription(title: string, description: string) {
  return apiRequest<{
    provider: string;
    requiresUserApproval: boolean;
    suggestedTitle: string;
    suggestedDescription: string;
    note: string;
  }>('/ai/improve-description', {
    method: 'POST',
    body: JSON.stringify({ title, description }),
  });
}

export async function aiFindDuplicates(payload: {
  latitude: number;
  longitude: number;
  category: IssueCategory;
  title: string;
}) {
  return apiRequest<{
    databaseConnected: boolean;
    duplicates: {
      id: string;
      report_code: string;
      title: string;
      status: string;
      distance_meters: number;
    }[];
    note: string;
  }>('/ai/find-duplicates', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
