import { CloudRain, CloudSun, Droplets, Wind } from 'lucide-react';
import type { IntelligenceOverview } from '../../services/intelligenceService';
import { GlassCard } from '../common/GlassCard';
import { DataSourceIndicator } from './DataSourceIndicator';

interface WeatherIntelligenceProps {
  weather: IntelligenceOverview['weather'] | null;
  loading: boolean;
}

export function WeatherIntelligence({ weather, loading }: WeatherIntelligenceProps) {
  const isRain = (weather?.current?.condition ?? '').toLowerCase().includes('rain');

  return (
    <GlassCard interactive={false} className="p-6 flex flex-col justify-between space-y-4 relative overflow-hidden">
      <div className="flex items-start justify-between gap-2">
        <div>
          <span className="font-mono-telemetry text-[11px] uppercase tracking-wider text-[#8B5CF6]">
            Visakhapatnam Weather
          </span>
          <h3 className="mt-1 font-display text-lg font-bold text-[#F8FAFC]">
            Live Weather Intelligence
          </h3>
        </div>
        <DataSourceIndicator kind={weather?.available ? 'live' : 'unavailable'} customLabel={weather?.available ? 'Open-Meteo' : 'Offline'} />
      </div>

      {loading ? (
        <div className="h-36 rounded-2xl bg-white/[0.04] animate-pulse" />
      ) : !weather?.available || !weather.current ? (
        <div className="rounded-xl bg-white/[0.03] border border-white/10 p-4 text-xs text-[#94A3B8]">
          Weather telemetry is currently unavailable ({weather?.error ?? 'API unreachable'}).
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-[#00F0FF]/10 border border-[#00F0FF]/25 flex items-center justify-center">
                {isRain ? (
                  <CloudRain className="w-6 h-6 text-[#00F0FF]" aria-hidden="true" />
                ) : (
                  <CloudSun className="w-6 h-6 text-[#00F0FF]" aria-hidden="true" />
                )}
              </div>
              <div>
                <span className="font-display text-3xl font-bold text-[#F8FAFC]">
                  {weather.current.temperatureC ?? '—'}°C
                </span>
                <p className="text-xs text-[#94A3B8]">{weather.current.condition}</p>
              </div>
            </div>

            <div className="text-right text-xs font-mono-telemetry text-[#94A3B8] space-y-1">
              <p>Feels {weather.current.feelsLikeC ?? '—'}°C</p>
              <p className="inline-flex items-center gap-1">
                <Droplets className="w-3 h-3 text-[#00F0FF]" aria-hidden="true" />
                {weather.current.humidity ?? '—'}%
              </p>
              <p className="inline-flex items-center gap-1 ml-2">
                <Wind className="w-3 h-3 text-[#8B5CF6]" aria-hidden="true" />
                {weather.current.windSpeedKmh ?? '—'} km/h
              </p>
            </div>
          </div>

          {weather.daily.length > 0 && (
            <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5 pt-2">
              {weather.daily.slice(0, 7).map((d) => (
                <div
                  key={d.date}
                  className="rounded-lg bg-white/[0.04] border border-white/10 p-1.5 text-center"
                >
                  <span className="block font-mono-telemetry text-[10px] text-[#94A3B8]">
                    {d.date.slice(5)}
                  </span>
                  <span className="block font-display text-xs font-semibold text-[#F8FAFC]">
                    {Math.round(d.tempMaxC)}°
                  </span>
                  <span className="block font-mono-telemetry text-[10px] text-[#00F0FF]">
                    {d.rainProbabilityMax}%
                  </span>
                </div>
              ))}
            </div>
          )}

          <p className="text-[11px] font-mono-telemetry text-[#94A3B8]">
            Source: {weather.source} · Observed:{' '}
            {weather.observedAt ? new Date(weather.observedAt).toLocaleString() : 'N/A'}
          </p>
        </>
      )}
    </GlassCard>
  );
}
