const VIZAG_LAT = 17.6868;
const VIZAG_LNG = 83.2185;
const CACHE_TTL_MS = 15 * 60 * 1000;

export interface WeatherPayload {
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
}

export interface AirQualityPayload {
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
}

let weatherCache: { expiresAt: number; data: WeatherPayload } | null = null;
let aqCache: { expiresAt: number; data: AirQualityPayload } | null = null;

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

async function fetchWithTimeoutAndRetry(url: string, timeoutMs = 5000): Promise<Response> {
  let lastError: unknown;
  for (let attempt = 0; attempt < 2; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, { signal: controller.signal });
      clearTimeout(timer);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res;
    } catch (err) {
      clearTimeout(timer);
      lastError = err;
    }
  }
  throw lastError;
}

export async function getVizagWeather(): Promise<WeatherPayload> {
  if (weatherCache && Date.now() < weatherCache.expiresAt) {
    return weatherCache.data;
  }

  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${VIZAG_LAT}&longitude=${VIZAG_LNG}` +
    `&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m` +
    `&hourly=temperature_2m,precipitation_probability&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max` +
    `&timezone=Asia%2FKolkata&forecast_days=7`;

  try {
    const res = await fetchWithTimeoutAndRetry(url);
    const json = (await res.json()) as Record<string, any>;
    const cur = json.current ?? {};
    const hourlyTimes: string[] = json.hourly?.time ?? [];
    const hourlyTemps: number[] = json.hourly?.temperature_2m ?? [];
    const hourlyRain: number[] = json.hourly?.precipitation_probability ?? [];

    const dailyTimes: string[] = json.daily?.time ?? [];
    const dailyMax: number[] = json.daily?.temperature_2m_max ?? [];
    const dailyMin: number[] = json.daily?.temperature_2m_min ?? [];
    const dailyRain: number[] = json.daily?.precipitation_probability_max ?? [];

    const payload: WeatherPayload = {
      available: true,
      city: 'Visakhapatnam',
      source: 'Open-Meteo Weather API',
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

    weatherCache = { expiresAt: Date.now() + CACHE_TTL_MS, data: payload };
    return payload;
  } catch (err) {
    return {
      available: false,
      city: 'Visakhapatnam',
      source: 'Open-Meteo Weather API',
      observedAt: null,
      current: null,
      hourly: [],
      daily: [],
      error: err instanceof Error ? err.message : 'Weather service unavailable.',
    };
  }
}

export async function getVizagAirQuality(): Promise<AirQualityPayload> {
  if (aqCache && Date.now() < aqCache.expiresAt) {
    return aqCache.data;
  }

  const url =
    `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${VIZAG_LAT}&longitude=${VIZAG_LNG}` +
    `&current=us_aqi,pm2_5,pm10,nitrogen_dioxide,ozone,carbon_monoxide` +
    `&hourly=us_aqi,pm2_5&timezone=Asia%2FKolkata&forecast_days=1`;

  try {
    const res = await fetchWithTimeoutAndRetry(url);
    const json = (await res.json()) as Record<string, any>;
    const cur = json.current ?? {};
    const hourlyTimes: string[] = json.hourly?.time ?? [];
    const hourlyAqi: (number | null)[] = json.hourly?.us_aqi ?? [];
    const hourlyPm25: (number | null)[] = json.hourly?.pm2_5 ?? [];

    const payload: AirQualityPayload = {
      available: true,
      city: 'Visakhapatnam',
      source: 'Open-Meteo Air Quality API',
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

    aqCache = { expiresAt: Date.now() + CACHE_TTL_MS, data: payload };
    return payload;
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
      error: err instanceof Error ? err.message : 'Air quality service unavailable.',
    };
  }
}
