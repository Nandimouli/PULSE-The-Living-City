import { MapPin, ThumbsUp, X } from 'lucide-react';
import type {
  DemoCivicMarker,
  IssueCategory,
  IssueStatus,
  PilotNeighborhood,
} from '../../types/pulse';
import { ISSUE_CATEGORY_META, ISSUE_STATUS_META } from '../../utils/geoDemoData';
import { GlassCard } from '../common/GlassCard';

interface LocationInfoPanelProps {
  neighborhood: PilotNeighborhood | null;
  selectedMarker: DemoCivicMarker | null;
  markers: DemoCivicMarker[];
  onClearMarker: () => void;
}

export function LocationInfoPanel({
  neighborhood,
  selectedMarker,
  markers,
  onClearMarker,
}: LocationInfoPanelProps) {
  const scopedMarkers = neighborhood
    ? markers.filter((m) => m.neighborhoodId === neighborhood.id)
    : markers;

  const categoryCounts = scopedMarkers.reduce<Partial<Record<IssueCategory, number>>>((acc, m) => {
    acc[m.category] = (acc[m.category] ?? 0) + 1;
    return acc;
  }, {});

  const statusCounts = scopedMarkers.reduce<Partial<Record<IssueStatus, number>>>((acc, m) => {
    acc[m.status] = (acc[m.status] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <GlassCard interactive={false} className="p-5 space-y-4">
      {selectedMarker ? (
        <div className="space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="font-mono-telemetry text-[11px] uppercase tracking-wider text-[#00F0FF]">
                Selected Demo Marker · {ISSUE_CATEGORY_META[selectedMarker.category].label}
              </span>
              <h4 className="mt-1 font-display text-lg font-bold text-[#F8FAFC]">
                {selectedMarker.title}
              </h4>
            </div>
            <button
              type="button"
              onClick={onClearMarker}
              aria-label="Close selected marker details"
              className="w-8 h-8 rounded-full bg-white/[0.06] flex items-center justify-center text-[#94A3B8] hover:text-[#F8FAFC] cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <p className="text-xs sm:text-sm text-[#94A3B8] leading-relaxed">
            {selectedMarker.description}
          </p>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10 text-xs">
            <span
              className={`font-mono-telemetry px-2.5 py-1 rounded-full ${
                ISSUE_STATUS_META[selectedMarker.status].bgClass
              }`}
            >
              {ISSUE_STATUS_META[selectedMarker.status].label}
            </span>
            <span className="font-mono-telemetry text-[#94A3B8]">{selectedMarker.reportedAt}</span>
            <span className="inline-flex items-center gap-1 font-mono-telemetry text-[#F8FAFC]">
              <ThumbsUp className="w-3.5 h-3.5 text-[#00F0FF]" aria-hidden="true" />
              {selectedMarker.upvotes}
            </span>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-mono-telemetry text-[11px] uppercase tracking-wider text-[#00F0FF]">
                {neighborhood ? neighborhood.zoneLabel : 'Visakhapatnam Overview'}
              </p>
              <h4 className="mt-0.5 font-display text-xl font-bold text-[#F8FAFC]">
                {neighborhood ? neighborhood.name : 'All Pilot Corridors'}
              </h4>
            </div>
            <span className="font-mono-telemetry text-[11px] px-2.5 py-1 rounded-full bg-[#F59E0B]/15 text-[#F59E0B]">
              Demo Data
            </span>
          </div>

          <p className="text-xs sm:text-sm text-[#94A3B8] leading-relaxed">
            {neighborhood
              ? neighborhood.description
              : 'Viewing combined demonstration reports across all 5 Visakhapatnam pilot exploration areas.'}
          </p>

          {neighborhood && (
            <div className="flex items-center gap-2 text-[11px] font-mono-telemetry text-[#94A3B8]">
              <MapPin className="w-3.5 h-3.5 text-[#00F0FF]" aria-hidden="true" />
              <span>
                {neighborhood.lat.toFixed(4)}° N, {neighborhood.lng.toFixed(4)}° E · Health Index{' '}
                {neighborhood.healthScore}/100 (Demo)
              </span>
            </div>
          )}
        </div>
      )}

      {/* Breakdown Grid */}
      <div className="pt-4 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <span className="block font-mono-telemetry text-[11px] uppercase tracking-wider text-[#94A3B8] mb-2">
            Demo Reports ({scopedMarkers.length})
          </span>
          <div className="flex flex-wrap gap-1.5">
            {(Object.keys(categoryCounts) as IssueCategory[]).map((cat) => (
              <span
                key={cat}
                className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-white/[0.04] border border-white/10 text-[11px] text-[#F8FAFC]"
              >
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: ISSUE_CATEGORY_META[cat].color }}
                />
                {ISSUE_CATEGORY_META[cat].shortLabel}: {categoryCounts[cat]}
              </span>
            ))}
            {scopedMarkers.length === 0 && (
              <span className="text-xs text-[#94A3B8]">No matching demo markers.</span>
            )}
          </div>
        </div>

        <div>
          <span className="block font-mono-telemetry text-[11px] uppercase tracking-wider text-[#94A3B8] mb-2">
            Status Breakdown
          </span>
          <div className="flex flex-wrap gap-1.5">
            {(Object.keys(statusCounts) as IssueStatus[]).map((st) => (
              <span
                key={st}
                className={`font-mono-telemetry text-[11px] px-2 py-1 rounded-lg ${ISSUE_STATUS_META[st].bgClass}`}
              >
                {ISSUE_STATUS_META[st].label}: {statusCounts[st]}
              </span>
            ))}
          </div>
        </div>
      </div>
    </GlassCard>
  );
}
