import { ArrowRight, MapPin } from 'lucide-react';
import { useNeighborhoods } from '../../hooks/useNeighborhoods';
import { useReports } from '../../hooks/useReports';
import { GlassCard } from '../common/GlassCard';
import { SectionHeading } from '../common/SectionHeading';

export function ExploreVizagSection() {
  const { neighborhoods } = useNeighborhoods();
  const { reports, isDemoFallback } = useReports();

  const handleExplore = () => {
    const el = document.getElementById('live-city');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section id="explore-vizag" className="relative py-20 sm:py-24 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto">
        <SectionHeading
          eyebrow="Explore Vizag"
          badge="Real Pilot Coordinates"
          title="Five Pilot Corridors Across Visakhapatnam"
          description="Discover verified Visakhapatnam exploration corridors, live approved report counts, and spatial context."
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {neighborhoods.map((area) => {
            const areaReports = reports.filter((r) => r.neighborhoodId === area.id).length;
            return (
              <GlassCard key={area.id} tone={area.tone} className="p-5 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono-telemetry text-[#00F0FF]">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3 h-3" aria-hidden="true" />
                      {area.lat.toFixed(2)}°N
                    </span>
                    <span className="text-[#10B981] font-bold">Score {area.healthScore}</span>
                  </div>
                  <h3 className="mt-2 font-display text-lg font-bold text-[#F8FAFC]">{area.name}</h3>
                  <p className="mt-1.5 text-xs text-[#94A3B8] leading-relaxed">{area.description}</p>
                </div>

                <div className="pt-3 border-t border-white/10 space-y-3">
                  <div className="flex items-center justify-between text-xs font-mono-telemetry">
                    <span className="text-[#94A3B8]">
                      {isDemoFallback ? 'Demo Reports' : 'Public Reports'}
                    </span>
                    <span className="text-[#F8FAFC] font-bold">{areaReports}</span>
                  </div>

                  <button
                    type="button"
                    onClick={handleExplore}
                    className="w-full min-h-[36px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-white/[0.06] border border-white/15 text-xs font-medium text-[#00F0FF] hover:bg-[#00F0FF]/15 transition-colors cursor-pointer"
                  >
                    <span>Explore Corridor</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </GlassCard>
            );
          })}
        </div>
      </div>
    </section>
  );
}
