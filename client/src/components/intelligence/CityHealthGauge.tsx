import { Info } from 'lucide-react';
import type { IntelligenceOverview } from '../../services/intelligenceService';
import { GlassCard } from '../common/GlassCard';
import { DataSourceIndicator } from './DataSourceIndicator';

interface CityHealthGaugeProps {
  health: IntelligenceOverview['healthIndex'] | null;
  loading: boolean;
}

export function CityHealthGauge({ health, loading }: CityHealthGaugeProps) {
  const score = health?.score ?? 0;
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const dashOffset =
    health?.sufficientData && health.score !== null
      ? circumference - (score / 100) * circumference
      : circumference;

  return (
    <GlassCard interactive={false} className="p-6 flex flex-col justify-between space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <span className="font-mono-telemetry text-[11px] uppercase tracking-wider text-[#00F0FF]">
            Experimental PULSE Metric
          </span>
          <h3 className="mt-1 font-display text-lg font-bold text-[#F8FAFC]">
            City Health Index
          </h3>
        </div>
        <DataSourceIndicator kind={health?.sufficientData ? 'live' : 'unavailable'} />
      </div>

      {loading ? (
        <div className="h-36 rounded-2xl bg-white/[0.04] animate-pulse" />
      ) : (
        <div className="flex flex-col sm:flex-row items-center gap-6">
          <div className="relative w-36 h-36 flex items-center justify-center shrink-0">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 140 140" aria-hidden="true">
              <circle
                cx="70"
                cy="70"
                r={radius}
                stroke="rgba(255,255,255,0.08)"
                strokeWidth="10"
                fill="none"
              />
              <circle
                cx="70"
                cy="70"
                r={radius}
                stroke={health?.sufficientData ? '#00F0FF' : '#94A3B8'}
                strokeWidth="10"
                strokeLinecap="round"
                fill="none"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                className="transition-all duration-700 ease-out"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="font-display text-3xl font-bold text-[#F8FAFC]">
                {health?.sufficientData && health.score !== null ? health.score : '—'}
              </span>
              <span className="font-mono-telemetry text-[10px] text-[#94A3B8]">
                {health?.sufficientData ? '/ 100' : 'Insufficient Data'}
              </span>
            </div>
          </div>

          <div className="flex-1 w-full space-y-2">
            {(health?.indicators ?? []).map((ind) => (
              <div key={ind.key} className="flex items-center justify-between text-xs gap-2">
                <span className="text-[#94A3B8] truncate">
                  {ind.label} ({Math.round(ind.weight * 100)}%)
                </span>
                <span className="font-mono-telemetry text-[#F8FAFC] shrink-0">
                  {ind.value !== null ? `${ind.value} ${ind.unit}` : '—'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="pt-3 border-t border-white/10 text-[11px] text-[#94A3B8] flex items-start gap-2">
        <Info className="w-3.5 h-3.5 text-[#00F0FF] shrink-0 mt-0.5" aria-hidden="true" />
        <span>
          {health
            ? `Coverage: ${health.dataCoveragePct}% · Confidence: ${health.confidence}. Not an official government rating.`
            : 'Requires >= 3 approved public reports to compute score.'}
        </span>
      </div>
    </GlassCard>
  );
}
