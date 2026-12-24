import { useState } from 'react';
import { Pause, Play, Radio } from 'lucide-react';
import { useCityIntelligence } from '../../hooks/useCityIntelligence';
import { useReports } from '../../hooks/useReports';

export function LiveActivityTicker() {
  const [paused, setPaused] = useState(false);
  const { reports } = useReports();
  const { overview } = useCityIntelligence(30, 14);

  const weatherText =
    overview?.weather.available && overview.weather.current
      ? `Visakhapatnam Weather: ${overview.weather.current.temperatureC}°C (${overview.weather.current.condition}) · Wind ${overview.weather.current.windSpeedKmh} km/h`
      : null;

  const aqText =
    overview?.airQuality.available && overview.airQuality.current
      ? `Visakhapatnam US AQI: ${overview.airQuality.current.aqi} (${overview.airQuality.current.category}) · PM2.5 ${overview.airQuality.current.pm25} µg/m³`
      : null;

  const events = [
    ...(weatherText ? [{ id: 'wx', text: weatherText }] : []),
    ...(aqText ? [{ id: 'aq', text: aqText }] : []),
    ...reports.slice(0, 4).map((r) => ({
      id: r.id,
      text: `${r.title} · Status: ${r.status.replace('_', ' ')}`,
    })),
  ];

  return (
    <div
      className="border-y border-white/10 bg-[#050811]/90 py-2.5 px-4 sm:px-6"
      role="region"
      aria-label="Live City Activity Ticker"
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 shrink-0 text-xs font-mono-telemetry text-[#00F0FF]">
          <Radio className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Live Feed</span>
        </div>

        <div className="flex-1 overflow-hidden">
          <div
            className={`flex items-center gap-8 whitespace-nowrap text-xs text-[#94A3B8] ${
              paused ? '' : 'animate-pulse'
            }`}
          >
            {events.length === 0 ? (
              <span>Connecting to Visakhapatnam live telemetry...</span>
            ) : (
              events.slice(0, 3).map((ev) => (
                <span key={ev.id} className="truncate max-w-xs sm:max-w-md">
                  • {ev.text}
                </span>
              ))
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-label={paused ? 'Resume activity ticker' : 'Pause activity ticker'}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/[0.06] border border-white/10 text-[11px] font-mono-telemetry text-[#94A3B8] hover:text-[#F8FAFC] cursor-pointer shrink-0"
        >
          {paused ? (
            <Play className="w-3 h-3" aria-hidden="true" />
          ) : (
            <Pause className="w-3 h-3" aria-hidden="true" />
          )}
          <span>{paused ? 'Resume' : 'Pause'}</span>
        </button>
      </div>
    </div>
  );
}
