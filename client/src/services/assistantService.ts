import { apiRequest } from './apiClient';
import {
  fetchDirectVizagAirQuality,
  fetchDirectVizagWeather,
} from './openMeteoClient';

export interface AssistantLocationLink {
  id: string;
  name: string;
  neighborhoodId: string;
  lat: number;
  lng: number;
  reportId?: string;
}

export interface AssistantReportRef {
  id: string;
  reportCode: string;
  title: string;
  status: string;
  category: string;
  neighborhoodName: string;
}

export interface AssistantResponse {
  answer: string;
  provider: 'openai-grounded' | 'deterministic-rule-based' | 'client-open-meteo-fallback';
  databaseConnected: boolean;
  sources: { label: string; kind: 'database' | 'open-meteo' | 'auth' }[];
  locations: AssistantLocationLink[];
  reports: AssistantReportRef[];
  recommendations: string[];
  suggestedFollowUps: string[];
  lastUpdated: string;
}

export async function askCityAssistant(query: string): Promise<AssistantResponse> {
  try {
    return await apiRequest<AssistantResponse>('/ai/assistant', {
      method: 'POST',
      body: JSON.stringify({ query }),
    });
  } catch {
    const q = query.toLowerCase();
    const nowIso = new Date().toISOString();

    if (
      q.includes('air quality') ||
      q.includes('aqi') ||
      q.includes('pollution') ||
      q.includes('weather') ||
      q.includes('temperature')
    ) {
      const [aq, wx] = await Promise.all([
        fetchDirectVizagAirQuality(),
        fetchDirectVizagWeather(),
      ]);
      const aqText =
        aq.available && aq.current
          ? `Modeled US AQI in Visakhapatnam is ${aq.current.aqi ?? 'N/A'} (${aq.current.category}), PM2.5 ${aq.current.pm25 ?? 'N/A'} µg/m³.`
          : 'Air quality telemetry is currently unavailable.';
      const wxText =
        wx.available && wx.current
          ? `Weather: ${wx.current.temperatureC}°C (${wx.current.condition}), wind ${wx.current.windSpeedKmh} km/h.`
          : '';

      return {
        answer: `${aqText} ${wxText} (Backend API offline; fetched directly from Open-Meteo.)`.trim(),
        provider: 'client-open-meteo-fallback',
        databaseConnected: false,
        sources: [{ label: 'Open-Meteo Direct API', kind: 'open-meteo' }],
        locations: [],
        reports: [],
        recommendations: ['Reconnect the backend API for live PostgreSQL civic report queries.'],
        suggestedFollowUps: [
          'What civic issues are reported near RK Beach?',
          'Which neighborhood has the most unresolved reports?',
        ],
        lastUpdated: nowIso,
      };
    }

    return {
      answer:
        'The PULSE backend API is currently offline or unreachable, so I cannot access verified civic reports or private complaint statuses. I never invent city statistics when live data is unavailable.',
      provider: 'client-open-meteo-fallback',
      databaseConnected: false,
      sources: [],
      locations: [],
      reports: [],
      recommendations: [
        'Start the Express backend or check your network connection, then retry your question.',
      ],
      suggestedFollowUps: ['What is the current air quality?'],
      lastUpdated: nowIso,
    };
  }
}
