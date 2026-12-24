import type { IntelligenceOverview } from './intelligenceService';

const VIZAG_LAT = 17.6868;
const VIZAG_LNG = 83.2185;

let cachedWeather: { expiresAt: number; data: IntelligenceOverview['weather'] } | null = null;
let inflightWeather: Promise<IntelligenceOverview['weather']> | null = null;
let cachedAq: { expiresAt: number; data: IntelligenceOverview['airQuality'] } | null = null;
let inflightAq: Promise<IntelligenceOverview['airQuality']> | null = null;

function decodeWmoCode(code: number | null | undefined): string {
  if (code == null) return 'Unknown';
  if (code === 0) return 'Clear Sky';
  if (code <= 3) return 'Partly Cloudy';
  if (code <= 48) return 'Fog / Haze';
  if (code <= 67) return 'Rain';
  if (code <= 77) return 'Showers';
  if (code <= 99) return 'Thunderstorm';
  return 'Variable';
}

function classifyUsAqi(aqi: number | null | undefined): string {
  if (aqi == null) return 'Unavailable';
  if (aqi <= 50) return 'Good';
  if (aqi <= 100) return 'Moderate';
  if (aqi <= 150) return 'Unhealthy for Sensitive Groups';
  if (aqi <= 200) return 'Unhealthy';
  if (aqi <= 300) return 'Very Unhealthy';
  return 'Hazardous';
}

export async function fetchDirectVizagWeather(): Promise<IntelligenceOverview['weather']> {
  if (cachedWeather && Date.now() < cachedWeather.expiresAt) {
    return cachedWeather.data;
  }
  if (inflightWeather) return inflightWeather;

  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${VIZAG_LAT}&longitude=${VIZAG_LNG}` +
    `&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m` +
    `&hourly=temperature_2m,precipitation_probability&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max` +
    `&timezone=Asia%2FKolkata&forecast_days=7`;

  inflightWeather = (async (): Promise<IntelligenceOverview['weather']> => {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = (await res.json()) as Record<string, any>;
      const cur = json.current ?? {};
      const hourlyTimes: string[] = json.hourly?.time ?? [];
      const hourlyTemps: number[] = json.hourly?.temperature_2m ?? [];
      const hourlyRain: number[] = json.hourly?.precipitation_probability ?? [];
      const dailyTimes: string[] = json.daily?.time ?? [];
      const dailyMax: number[] = json.daily?.temperature_2m_max ?? [];
      const dailyMin: number[] = json.daily?.temperature_2m_min ?? [];
      const dailyRain: number[] = json.daily?.precipitation_probability_max ?? [];

      const data: IntelligenceOverview['weather'] = {
        available: true,
        city: 'Visakhapatnam',
        source: 'Open-Meteo Weather API (Direct)',
        observedAt: cur.time ?? new Date().toISOString(),
        current: {
          temperatureC: cur.temperature_2m ?? null,
          feelsLikeC: cur.apparent_temperature ?? null,
          humidity: cur.relative_humidity_2m ?? null,
          windSpeedKmh: cur.wind_speed_10m ?? null,
          weatherCode: cur.weather_code ?? null,
          condition: decodeWmoCode(cur.weather_code),
          rainProbability: hourlyRain[0] ?? null,
        },
        hourly: hourlyTimes.slice(0, 12).map((time, i) => ({
          time,
          temperatureC: hourlyTemps[i] ?? 0,
          rainProbability: hourlyRain[i] ?? 0,
        })),
        daily: dailyTimes.slice(0, 7).map((date, i) => ({
          date,
          tempMaxC: dailyMax[i] ?? 0,
          tempMinC: dailyMin[i] ?? 0,
          rainProbabilityMax: dailyRain[i] ?? 0,
        })),
      };
      cachedWeather = { expiresAt: Date.now() + 120_000, data };
      return data;
    } catch (err) {
      return {
        available: false,
        city: 'Visakhapatnam',
        source: 'Open-Meteo Weather API',
        observedAt: null,
        current: null,
        hourly: [],
        daily: [],
        error: err instanceof Error ? err.message : 'Weather API unreachable',
      };
    } finally {
      inflightWeather = null;
    }
  })();

  return inflightWeather;
}

export async function fetchDirectVizagAirQuality(): Promise<IntelligenceOverview['airQuality']> {
  if (cachedAq && Date.now() < cachedAq.expiresAt) {
    return cachedAq.data;
  }
  if (inflightAq) return inflightAq;

  const url =
    `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${VIZAG_LAT}&longitude=${VIZAG_LNG}` +
    `&current=us_aqi,pm2_5,pm10,nitrogen_dioxide,ozone,carbon_monoxide` +
    `&hourly=us_aqi,pm2_5&timezone=Asia%2FKolkata&forecast_days=1`;

  inflightAq = (async (): Promise<IntelligenceOverview['airQuality']> => {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = (await res.json()) as Record<string, any>;
      const cur = json.current ?? {};
      const hourlyTimes: string[] = json.hourly?.time ?? [];
      const hourlyAqi: (number | null)[] = json.hourly?.us_aqi ?? [];
      const hourlyPm25: (number | null)[] = json.hourly?.pm2_5 ?? [];

      const data: IntelligenceOverview['airQuality'] = {
        available: true,
        city: 'Visakhapatnam',
        source: 'Open-Meteo Air Quality API (Direct)',
        standard: 'US AQI',
        isModeled: true,
        scopeNote: 'City-level modeled atmospheric estimate (not street-level sensor readings).',
        observedAt: cur.time ?? new Date().toISOString(),
        current: {
          aqi: cur.us_aqi ?? null,
          pm25: cur.pm2_5 ?? null,
          pm10: cur.pm10 ?? null,
          no2: cur.nitrogen_dioxide ?? null,
          o3: cur.ozone ?? null,
          co: cur.carbon_monoxide ?? null,
          category: classifyUsAqi(cur.us_aqi),
        },
        hourly: hourlyTimes.slice(0, 12).map((time, i) => ({
          time,
          aqi: hourlyAqi[i] ?? null,
          pm25: hourlyPm25[i] ?? null,
        })),
      };
      cachedAq = { expiresAt: Date.now() + 120_000, data };
      return data;
    } catch (err) {
      return {
        available: false,
        city: 'Visakhapatnam',
        source: 'Open-Meteo Air Quality API',
        standard: 'US AQI',
        isModeled: true,
        scopeNote: 'City-level modeled atmospheric estimate (not street-level sensor readings).',
        observedAt: null,
        current: null,
        hourly: [],
        error: err instanceof Error ? err.message : 'Air Quality API unreachable',
      };
    } finally {
      inflightAq = null;
    }
  })();

  return inflightAq;
}
