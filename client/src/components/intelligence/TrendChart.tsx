import { GlassCard } from '../common/GlassCard';
import { DataSourceIndicator } from './DataSourceIndicator';

interface TrendChartProps {
  series: { day: string; submitted: number; resolved: number }[];
  databaseConnected: boolean;
  loading: boolean;
}

export function TrendChart({ series, databaseConnected, loading }: TrendChartProps) {
  const maxVal = Math.max(1, ...series.map((s) => Math.max(s.submitted, s.resolved)));

  return (
    <GlassCard interactive={false} className="p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="font-mono-telemetry text-[11px] uppercase tracking-wider text-[#00F0FF]">
            14-Day Activity Trends
          </span>
          <h3 className="mt-1 font-display text-lg font-bold text-[#F8FAFC]">
            Submitted vs. Resolved Reports
          </h3>
        </div>
        <DataSourceIndicator kind={databaseConnected ? 'live' : 'unavailable'} />
      </div>

      {loading ? (
        <div className="h-36 rounded-2xl bg-white/[0.04] animate-pulse" />
      ) : !databaseConnected || series.length === 0 ? (
        <div className="rounded-xl bg-white/[0.03] border border-white/10 p-5 text-xs text-[#94A3B8] text-center">
          No database trend history available yet. Connect PostgreSQL/Supabase to track daily activity.
        </div>
      ) : (
        <div className="space-y-3">
          <div className="h-36 flex items-end gap-1.5 pt-4">
            {series.map((point) => (
              <div
                key={point.day}
                className="flex-1 flex items-end justify-center gap-0.5 h-full group relative"
                title={`${point.day}: ${point.submitted} submitted, ${point.resolved} resolved`}
              >
                <div
                  className="w-1/2 rounded-t bg-[#00F0FF]/80 transition-all"
                  style={{ height: `${Math.max(4, (point.submitted / maxVal) * 100)}%` }}
                />
                <div
                  className="w-1/2 rounded-t bg-[#10B981]/80 transition-all"
                  style={{ height: `${Math.max(4, (point.resolved / maxVal) * 100)}%` }}
                />
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between text-[11px] font-mono-telemetry text-[#94A3B8]">
            <span>{series[0]?.day}</span>
            <div className="flex items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#00F0FF]" /> Submitted
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#10B981]" /> Resolved
              </span>
            </div>
            <span>{series[series.length - 1]?.day}</span>
          </div>
        </div>
      )}
    </GlassCard>
  );
}
