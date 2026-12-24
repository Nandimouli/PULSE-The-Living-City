import { Lightbulb } from 'lucide-react';
import type { CityInsightsResponse } from '../../services/intelligenceService';
import { GlassCard } from '../common/GlassCard';
import { DataSourceIndicator } from './DataSourceIndicator';

interface CityInsightCardProps {
  insightsData: CityInsightsResponse | null;
}

export function CityInsightCard({ insightsData }: CityInsightCardProps) {
  const insights = insightsData?.insights ?? [];
  const recommendations = insightsData?.recommendations ?? [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <GlassCard interactive={false} className="p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <span className="font-mono-telemetry text-[11px] uppercase tracking-wider text-[#00F0FF]">
              Analytics Engine
            </span>
            <h3 className="mt-1 font-display text-lg font-bold text-[#F8FAFC]">
              Intelligent City Insights
            </h3>
          </div>
          <DataSourceIndicator kind={insightsData?.databaseConnected ? 'live' : 'unavailable'} />
        </div>

        {insights.length === 0 ? (
          <p className="text-xs text-[#94A3B8] rounded-xl bg-white/[0.03] border border-white/10 p-4">
            Insights require sufficient approved public reports in PostgreSQL (minimum 3 reports per
            metric) to avoid misleading conclusions from small sample sizes.
          </p>
        ) : (
          <ul className="space-y-3">
            {insights.map((ins) => (
              <li
                key={ins.id}
                className="rounded-xl bg-white/[0.04] border border-white/10 p-3.5 space-y-1"
              >
                <p className="text-sm font-medium text-[#F8FAFC]">{ins.headline}</p>
                <p className="text-[11px] font-mono-telemetry text-[#94A3B8]">
                  Window: {ins.comparisonPeriod} · Method: {ins.calculationMethod}
                </p>
              </li>
            ))}
          </ul>
        )}
      </GlassCard>

      <GlassCard interactive={false} className="p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <span className="font-mono-telemetry text-[11px] uppercase tracking-wider text-[#10B981]">
              Citizen Actions
            </span>
            <h3 className="mt-1 font-display text-lg font-bold text-[#F8FAFC]">
              Community Recommendations
            </h3>
          </div>
          <Lightbulb className="w-5 h-5 text-[#10B981]" aria-hidden="true" />
        </div>

        <ul className="space-y-2.5">
          {recommendations.map((rec) => (
            <li
              key={rec.id}
              className="rounded-xl bg-white/[0.04] border border-white/10 p-3.5"
            >
              <p className="text-sm font-medium text-[#F8FAFC]">{rec.title}</p>
              <p className="mt-1 text-xs text-[#94A3B8]">{rec.description}</p>
            </li>
          ))}
        </ul>

        <p className="text-[11px] text-[#94A3B8]/80">
          Community guidance only—does not represent official municipal decisions or emergency services.
        </p>
      </GlassCard>
    </div>
  );
}
