import { useState } from 'react';
import { ArrowLeft, Award, ShieldAlert } from 'lucide-react';
import { GlassCard } from '../components/common/GlassCard';
import { PulseButton } from '../components/common/PulseButton';
import { CityMap } from '../components/map/CityMap';
import { LocationInfoPanel } from '../components/panels/LocationInfoPanel';
import { ReportTimeline } from '../components/reports/ReportTimeline';
import type { DemoCivicMarker } from '../types/pulse';
import { DEMO_CIVIC_MARKERS, PILOT_NEIGHBORHOODS } from '../utils/geoDemoData';

interface PilotDemoPageProps {
  onExit: () => void;
}

const SIM_STAGES = ['Submitted', 'Under Review', 'Verified', 'Assigned', 'In Progress', 'Resolved'];

export function PilotDemoPage({ onExit }: PilotDemoPageProps) {
  const [selectedNbId, setSelectedNbId] = useState<string>('rk-beach');
  const [selectedMarker, setSelectedMarker] = useState<DemoCivicMarker | null>(DEMO_CIVIC_MARKERS[0]);
  const [stageIdx, setStageIdx] = useState(2);

  const selectedNb = PILOT_NEIGHBORHOODS.find((n) => n.id === selectedNbId) ?? PILOT_NEIGHBORHOODS[0];

  return (
    <div className="min-h-screen bg-[#060913] text-[#F8FAFC] px-4 sm:px-6 py-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Visible Demo Mode Banner */}
        <div className="rounded-2xl bg-[#F59E0B]/15 border border-[#F59E0B]/40 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs sm:text-sm">
            <ShieldAlert className="w-4 h-4 text-[#F59E0B] shrink-0" aria-hidden="true" />
            <span>
              <strong>DEMO MODE (/pilot):</strong> Safe public sandbox using isolated sample
              Visakhapatnam data. No changes affect production citizen records.
            </span>
          </div>
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#060913] border border-white/15 text-xs font-mono-telemetry text-[#00F0FF] cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to Main Site</span>
          </button>
        </div>

        {/* Neighborhood Selector */}
        <div className="flex flex-wrap gap-2">
          {PILOT_NEIGHBORHOODS.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => setSelectedNbId(n.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-medium cursor-pointer ${
                selectedNbId === n.id
                  ? 'bg-[#00F0FF] text-[#060913] font-semibold'
                  : 'bg-white/[0.05] text-[#94A3B8] border border-white/10'
              }`}
            >
              {n.name} (Demo Score: {n.healthScore})
            </button>
          ))}
        </div>

        {/* Map + Info */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <GlassCard interactive={false} className="lg:col-span-7 p-2.5">
            <CityMap
              neighborhoods={PILOT_NEIGHBORHOODS}
              selectedNeighborhood={selectedNb}
              markers={DEMO_CIVIC_MARKERS}
              layers={{
                markers: true,
                heatmap: true,
                pilotZones: true,
                environmentPlaceholder: false,
                trafficPlaceholder: false,
              }}
              onSelectMarker={setSelectedMarker}
              onSelectNeighborhood={(id) => setSelectedNbId(id)}
            />
          </GlassCard>

          <div className="lg:col-span-5 space-y-4">
            <LocationInfoPanel
              neighborhood={selectedNb}
              selectedMarker={selectedMarker}
              markers={DEMO_CIVIC_MARKERS}
              onClearMarker={() => setSelectedMarker(null)}
            />

            {/* Simulated Report Lifecycle */}
            <GlassCard interactive={false} className="p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono-telemetry text-xs text-[#00F0FF]">
                  Simulated Report Lifecycle (Demo)
                </span>
                <PulseButton
                  variant="secondary"
                  size="sm"
                  onClick={() => setStageIdx((i) => (i + 1) % SIM_STAGES.length)}
                >
                  Advance Stage
                </PulseButton>
              </div>
              <ReportTimeline currentStatus={SIM_STAGES[stageIdx]} />
            </GlassCard>

            {/* Sample Citizen Badges */}
            <GlassCard interactive={false} className="p-5 space-y-2.5">
              <span className="font-mono-telemetry text-xs text-[#10B981] inline-flex items-center gap-1.5">
                <Award className="w-4 h-4" aria-hidden="true" />
                Sample Citizen Impact Badges
              </span>
              <div className="flex flex-wrap gap-2 text-xs">
                {['First Report', 'Community Observer', 'Civic Contributor', 'Resolution Contributor'].map(
                  (b) => (
                    <span
                      key={b}
                      className="px-2.5 py-1 rounded-full bg-[#10B981]/15 border border-[#10B981]/30 text-[#F8FAFC]"
                    >
                      {b}
                    </span>
                  )
                )}
              </div>
            </GlassCard>
          </div>
        </div>
      </div>
    </div>
  );
}
