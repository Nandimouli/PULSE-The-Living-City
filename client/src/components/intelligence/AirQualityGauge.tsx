import { Wind } from 'lucide-react';
import type { IntelligenceOverview } from '../../services/intelligenceService';
import { GlassCard } from '../common/GlassCard';
import { DataSourceIndicator } from './DataSourceIndicator';

interface AirQualityGaugeProps {
  airQuality: IntelligenceOverview['airQuality'] | null;
  loading: boolean;
}

export function AirQualityGauge({ airQuality, loading }: AirQualityGaugeProps) {
  const cur = airQuality?.current;
  const pollutants = [
    { label: 'PM2.5', value: cur?.pm25, unit: 'µg/m³' },
    { label: 'PM10', value: cur?.pm10, unit: 'µg/m³' },
    { label: 'NO₂', value: cur?.no2, unit: 'µg/m³' },
    { label: 'O₃', value: cur?.o3, unit: 'µg/m³' },
    { label: 'CO', value: cur?.co, unit: 'µg/m³' },
  ];

  return (
    <GlassCard interactive={false} className="p-6 flex flex-col justify-between space-y-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <span className="font-mono-telemetry text-[11px] uppercase tracking-wider text-[#10B981]">
            Air Quality ({airQuality?.standard ?? 'US AQI'})
          </span>
          <h3 className="mt-1 font-display text-lg font-bold text-[#F8FAFC]">
            Environmental Intelligence
          </h3>
        </div>
        <DataSourceIndicator kind={airQuality?.available ? 'modeled' : 'unavailable'} />
      </div>

      {loading ? (
        <div className="h-36 rounded-2xl bg-white/[0.04] animate-pulse" />
      ) : !airQuality?.available || !cur ? (
        <div className="rounded-xl bg-white/[0.03] border border-white/10 p-4 text-xs text-[#94A3B8]">
          Air quality data is currently unavailable ({airQuality?.error ?? 'API unreachable'}).
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-[#10B981]/10 border border-[#10B981]/25 flex items-center justify-center">
                <Wind className="w-6 h-6 text-[#10B981]" aria-hidden="true" />
              </div>
              <div>
                <span className="font-display text-3xl font-bold text-[#F8FAFC]">
                  {cur.aqi ?? '—'}
                </span>
                <p className="text-xs text-[#10B981]">{cur.category}</p>
              </div>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 flex-1 max-w-md">
              {pollutants.map((p) => (
                <div
                  key={p.label}
                  className="rounded-lg bg-white/[0.04] border border-white/10 p-2 text-center"
                >
                  <span className="block font-mono-telemetry text-[10px] text-[#94A3B8]">
                    {p.label}
                  </span>
                  <span className="block font-display text-xs font-bold text-[#F8FAFC] mt-0.5">
                    {p.value !== null && p.value !== undefined ? p.value : '—'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <p className="text-[11px] font-mono-telemetry text-[#94A3B8]">
            {airQuality.scopeNote} Source: {airQuality.source}.
          </p>
        </>
      )}
    </GlassCard>
  );
}
