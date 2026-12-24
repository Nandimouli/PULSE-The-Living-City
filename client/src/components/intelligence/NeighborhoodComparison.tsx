import { useState } from 'react';
import type { NeighborhoodIntelligenceResponse } from '../../services/intelligenceService';
import { GlassCard } from '../common/GlassCard';
import { DataSourceIndicator } from './DataSourceIndicator';

interface NeighborhoodComparisonProps {
  data: NeighborhoodIntelligenceResponse | null;
}

export function NeighborhoodComparison({ data }: NeighborhoodComparisonProps) {
  const list = data?.neighborhoods ?? [];
  const [leftSlug, setLeftSlug] = useState('rk-beach');
  const [rightSlug, setRightSlug] = useState('gajuwaka');

  const left = list.find((n) => n.slug === leftSlug) ?? list[0];
  const right = list.find((n) => n.slug === rightSlug) ?? list[1];

  return (
    <GlassCard interactive={false} className="p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="font-mono-telemetry text-[11px] uppercase tracking-wider text-[#8B5CF6]">
            Pilot Corridor Analytics
          </span>
          <h3 className="mt-1 font-display text-lg font-bold text-[#F8FAFC]">
            Neighborhood Intelligence &amp; Comparison
          </h3>
        </div>
        <DataSourceIndicator kind={data?.databaseConnected ? 'live' : 'unavailable'} />
      </div>

      {!data?.databaseConnected || list.length === 0 ? (
        <p className="text-xs text-[#94A3B8] rounded-xl bg-white/[0.03] border border-white/10 p-4">
          Connect PostgreSQL to compare live approved report counts and resolution rates across RK
          Beach, MVP Colony, Dwaraka Nagar, Gajuwaka, and Beach Road.
        </p>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { item: left, slug: leftSlug, onChange: setLeftSlug, label: 'Corridor A' },
              { item: right, slug: rightSlug, onChange: setRightSlug, label: 'Corridor B' },
            ].map((slot) => (
              <div
                key={slot.label}
                className="rounded-2xl bg-white/[0.04] border border-white/10 p-4 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-telemetry text-[11px] text-[#94A3B8]">
                    {slot.label}
                  </span>
                  <select
                    aria-label={slot.label}
                    value={slot.slug}
                    onChange={(e) => slot.onChange(e.target.value)}
                    className="rounded-lg bg-[#060913] border border-white/15 px-2.5 py-1 text-xs text-[#F8FAFC]"
                  >
                    {list.map((n) => (
                      <option key={n.slug} value={n.slug}>
                        {n.name}
                      </option>
                    ))}
                  </select>
                </div>

                {slot.item && (
                  <div className="grid grid-cols-3 gap-2 text-center pt-1">
                    <div>
                      <span className="block text-[10px] font-mono-telemetry text-[#94A3B8]">
                        Approved
                      </span>
                      <span className="font-display text-lg font-bold text-[#F8FAFC]">
                        {slot.item.total_reports}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] font-mono-telemetry text-[#94A3B8]">
                        Active
                      </span>
                      <span className="font-display text-lg font-bold text-[#FF4D6D]">
                        {slot.item.active_reports}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] font-mono-telemetry text-[#94A3B8]">
                        Resolved
                      </span>
                      <span className="font-display text-lg font-bold text-[#10B981]">
                        {slot.item.resolutionRate !== null ? `${slot.item.resolutionRate}%` : '—'}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          <p className="text-[11px] font-mono-telemetry text-[#94A3B8]">
            {data.environmentalScopeNote}
          </p>
        </>
      )}
    </GlassCard>
  );
}
