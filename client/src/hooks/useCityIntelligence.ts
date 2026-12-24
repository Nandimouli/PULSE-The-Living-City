import { useCallback, useEffect, useState } from 'react';
import {
  type CityInsightsResponse,
  type IntelligenceOverview,
  type NeighborhoodIntelligenceResponse,
  type TrendSeriesResponse,
  fetchCityInsights,
  fetchIntelligenceOverview,
  fetchNeighborhoodIntelligence,
  fetchTrends,
} from '../services/intelligenceService';
import {
  fetchDirectVizagAirQuality,
  fetchDirectVizagWeather,
} from '../services/openMeteoClient';

interface CachedBundle {
  overview: IntelligenceOverview;
  insights: CityInsightsResponse;
  trends: TrendSeriesResponse;
  neighborhoods: NeighborhoodIntelligenceResponse;
}

const bundleCache = new Map<string, { expiresAt: number; data: CachedBundle }>();
const inflightBundle = new Map<string, Promise<CachedBundle>>();

async function loadIntelligenceBundle(windowDays: number, trendDays: number): Promise<CachedBundle> {
  const key = `${windowDays}:${trendDays}`;
  const cached = bundleCache.get(key);
  if (cached && Date.now() < cached.expiresAt) {
    return cached.data;
  }

  const existing = inflightBundle.get(key);
  if (existing) return existing;

  const promise = (async (): Promise<CachedBundle> => {
    try {
      const [overview, insights, trends, neighborhoods] = await Promise.all([
        fetchIntelligenceOverview(windowDays),
        fetchCityInsights(),
        fetchTrends(trendDays),
        fetchNeighborhoodIntelligence(),
      ]);
      const data = { overview, insights, trends, neighborhoods };
      bundleCache.set(key, { expiresAt: Date.now() + 60_000, data });
      return data;
    } catch {
      const [weather, airQuality] = await Promise.all([
        fetchDirectVizagWeather(),
        fetchDirectVizagAirQuality(),
      ]);
      const data: CachedBundle = {
        overview: {
          databaseConnected: false,
          windowDays,
          stats: {
            activeReports: 0,
            resolvedReports: 0,
            totalPublicReports: 0,
            totalParticipants: 0,
          },
          categoryDistribution: [],
          healthIndex: {
            experimentalLabel: 'Experimental PULSE Metric (Not an Official Government Rating)',
            sufficientData: false,
            score: null,
            confidence: 'insufficient',
            dataCoveragePct: airQuality.available ? 20 : 0,
            windowDays,
            computedAt: new Date().toISOString(),
            formulaDescription: 'Requires >= 3 approved public reports in PostgreSQL.',
            indicators: [],
          },
          weather,
          airQuality,
          updatedAt: new Date().toISOString(),
        },
        insights: {
          databaseConnected: false,
          insights: [],
          recommendations: [
            {
              id: 'rec-live',
              title: 'Live Open-Meteo Weather & AQI Active',
              description:
                'Visakhapatnam environmental telemetry is streaming directly from Open-Meteo.',
            },
          ],
        },
        trends: { databaseConnected: false, days: trendDays, series: [] },
        neighborhoods: { databaseConnected: false, neighborhoods: [] },
      };
      bundleCache.set(key, { expiresAt: Date.now() + 60_000, data });
      return data;
    } finally {
      inflightBundle.delete(key);
    }
  })();

  inflightBundle.set(key, promise);
  return promise;
}

export function useCityIntelligence(windowDays = 30, trendDays = 14) {
  const [overview, setOverview] = useState<IntelligenceOverview | null>(null);
  const [insights, setInsights] = useState<CityInsightsResponse | null>(null);
  const [trends, setTrends] = useState<TrendSeriesResponse | null>(null);
  const [neighborhoods, setNeighborhoods] = useState<NeighborhoodIntelligenceResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    async (force = false) => {
      if (force) bundleCache.delete(`${windowDays}:${trendDays}`);
      setLoading(true);
      try {
        const bundle = await loadIntelligenceBundle(windowDays, trendDays);
        setOverview(bundle.overview);
        setInsights(bundle.insights);
        setTrends(bundle.trends);
        setNeighborhoods(bundle.neighborhoods);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to load city intelligence.');
      } finally {
        setLoading(false);
      }
    },
    [windowDays, trendDays]
  );

  useEffect(() => {
    load(false);
  }, [load]);

  return {
    overview,
    insights,
    trends,
    neighborhoods,
    loading,
    error,
    reload: () => load(true),
  };
}
