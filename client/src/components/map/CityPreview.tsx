import { Suspense, lazy, useCallback, useMemo, useState } from 'react';
import { Box, Layers, Maximize2 } from 'lucide-react';
import type {
  DemoCivicMarker,
  IssueCategory,
  IssueStatus,
  MapLayerVisibility,
} from '../../types/pulse';
import { useNeighborhoods } from '../../hooks/useNeighborhoods';
import { useRealtimeReports } from '../../hooks/useRealtimeReports';
import { useReports } from '../../hooks/useReports';
import { ErrorBoundary } from '../common/ErrorBoundary';
import { GlassCard } from '../common/GlassCard';
import { SectionHeading } from '../common/SectionHeading';
import { LocationInfoPanel } from '../panels/LocationInfoPanel';
import { PulseRadar } from '../radar/PulseRadar';
import { CityMap } from './CityMap';
import { MapControls } from './MapControls';
import { MapLayers } from './MapLayers';
import { MapLegend } from './MapLegend';
import { NeighborhoodSelector } from './NeighborhoodSelector';

const CityScene = lazy(() =>
  import('../city3d/CityScene').then((m) => ({ default: m.CityScene }))
);

interface CityPreviewProps {
  onOpenDigitalTwin?: () => void;
}

export function CityPreview({ onOpenDigitalTwin }: CityPreviewProps) {
  const { neighborhoods } = useNeighborhoods();
  const { reports: allReports, isDemoFallback, loading: reportsLoading, reload } = useReports();
  useRealtimeReports(reload);
  const [viewMode, setViewMode] = useState<'2d' | '3d'>('2d');
  const [selectedNeighborhoodId, setSelectedNeighborhoodId] = useState<string | null>('rk-beach');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<IssueCategory[]>([]);
  const [selectedStatuses, setSelectedStatuses] = useState<IssueStatus[]>([]);
  const [selectedMarker, setSelectedMarker] = useState<DemoCivicMarker | null>(null);
  const [layers, setLayers] = useState<MapLayerVisibility>({
    markers: true,
    heatmap: false,
    pilotZones: true,
    environmentPlaceholder: false,
    trafficPlaceholder: false,
  });

  const selectedNeighborhood = useMemo(
    () => neighborhoods.find((n) => n.id === selectedNeighborhoodId) ?? null,
    [neighborhoods, selectedNeighborhoodId]
  );

  const filteredMarkers = useMemo(() => {
    return allReports.filter((m) => {
      if (selectedCategories.length > 0 && !selectedCategories.includes(m.category)) {
        return false;
      }
      if (selectedStatuses.length > 0 && !selectedStatuses.includes(m.status)) {
        return false;
      }
      return true;
    });
  }, [allReports, selectedCategories, selectedStatuses]);

  const handleSelectNeighborhood = useCallback((id: string | null) => {
    setSelectedNeighborhoodId(id);
    setSelectedMarker(null);
  }, []);

  const handleToggleCategory = useCallback((category: IssueCategory) => {
    setSelectedCategories((prev) =>
      prev.includes(category) ? prev.filter((c) => c !== category) : [...prev, category]
    );
  }, []);

  const handleToggleStatus = useCallback((status: IssueStatus) => {
    setSelectedStatuses((prev) =>
      prev.includes(status) ? prev.filter((s) => s !== status) : [...prev, status]
    );
  }, []);

  const handleClearFilters = useCallback(() => {
    setSelectedCategories([]);
    setSelectedStatuses([]);
  }, []);

  const handleToggleLayer = useCallback((key: keyof MapLayerVisibility) => {
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  return (
    <section id="live-city" className="relative py-20 sm:py-28 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <SectionHeading
          eyebrow="Interactive Map & 3D Living City"
          badge="Phase 3 Spatial Explorer"
          title="Explore Visakhapatnam in 2D & 3D"
          description="Navigate real Visakhapatnam map tiles, inspect pilot neighborhoods, filter demonstration civic markers, toggle spatial layers, and switch to the illustrative procedural 3D city view."
        />

        {/* View Switcher Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono-telemetry text-[#94A3B8]">
            <span>Active View:</span>
            <span className="px-2.5 py-1 rounded-full bg-[#00F0FF]/10 border border-[#00F0FF]/30 text-[#00F0FF]">
              {viewMode === '2d' ? '2D Geographic Map (MapLibre)' : '3D Procedural City (Three.js)'}
            </span>
            <span
              className={`px-2.5 py-1 rounded-full border ${
                reportsLoading
                  ? 'bg-white/5 border-white/15 text-[#94A3B8]'
                  : isDemoFallback
                    ? 'bg-[#F59E0B]/15 border-[#F59E0B]/35 text-[#F59E0B]'
                    : 'bg-[#10B981]/15 border-[#10B981]/35 text-[#10B981]'
              }`}
            >
              {reportsLoading
                ? 'Connecting API...'
                : isDemoFallback
                  ? 'DB Offline (0 Live Reports)'
                  : 'Connected to Live API'}
            </span>
            {onOpenDigitalTwin && (
              <button
                type="button"
                onClick={onOpenDigitalTwin}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#8B5CF6]/20 border border-[#8B5CF6]/45 text-[#F8FAFC] hover:bg-[#8B5CF6]/35 transition-colors cursor-pointer"
              >
                <Maximize2 className="w-3 h-3 text-[#00F0FF]" aria-hidden="true" />
                <span>Full-Screen Digital Twin</span>
              </button>
            )}
          </div>

          <div
            className="inline-flex rounded-full bg-[#0D1326] p-1 border border-white/15"
            role="group"
            aria-label="2D and 3D view switcher"
          >
            <button
              type="button"
              onClick={() => setViewMode('2d')}
              aria-pressed={viewMode === '2d'}
              className={`min-h-[40px] inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                viewMode === '2d'
                  ? 'bg-[#00F0FF] text-[#060913] font-semibold'
                  : 'text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
            >
              <Layers className="w-4 h-4" aria-hidden="true" />
              <span>2D Map View</span>
            </button>

            <button
              type="button"
              onClick={() => setViewMode('3d')}
              aria-pressed={viewMode === '3d'}
              className={`min-h-[40px] inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                viewMode === '3d'
                  ? 'bg-[#8B5CF6] text-[#F8FAFC] font-semibold'
                  : 'text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
            >
              <Box className="w-4 h-4" aria-hidden="true" />
              <span>3D City View</span>
            </button>
          </div>
        </div>

        {/* Main Explorer Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Controls Column */}
          <div className="lg:col-span-4 space-y-4">
            <GlassCard interactive={false} className="p-5">
              <NeighborhoodSelector
                neighborhoods={neighborhoods}
                selectedId={selectedNeighborhoodId}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                onSelect={handleSelectNeighborhood}
              />
            </GlassCard>

            <GlassCard interactive={false} className="p-5">
              <MapControls
                selectedCategories={selectedCategories}
                selectedStatuses={selectedStatuses}
                onToggleCategory={handleToggleCategory}
                onToggleStatus={handleToggleStatus}
                onClearFilters={handleClearFilters}
                totalMatching={filteredMarkers.length}
                totalAvailable={allReports.length}
              />
            </GlassCard>

            <GlassCard interactive={false} className="p-5 space-y-4">
              <MapLayers layers={layers} onToggleLayer={handleToggleLayer} />
              <MapLegend />
            </GlassCard>
          </div>

          {/* Right Map / 3D Canvas + Location Info Panel */}
          <div className="lg:col-span-8 space-y-5">
            <GlassCard interactive={false} className="p-2.5 sm:p-3">
              {viewMode === '2d' ? (
                <CityMap
                  neighborhoods={neighborhoods}
                  selectedNeighborhood={selectedNeighborhood}
                  markers={filteredMarkers}
                  layers={layers}
                  onSelectMarker={setSelectedMarker}
                  onSelectNeighborhood={(id) => handleSelectNeighborhood(id)}
                />
              ) : (
                <ErrorBoundary>
                  <Suspense
                    fallback={
                      <div className="h-[440px] sm:h-[500px] lg:h-[540px] rounded-2xl bg-[#060913] flex items-center justify-center text-sm font-mono-telemetry text-[#00F0FF]">
                        Loading 3D Living City Scene...
                      </div>
                    }
                  >
                    <CityScene
                      neighborhoods={neighborhoods}
                      selectedNeighborhood={selectedNeighborhood}
                      markers={filteredMarkers}
                      onSelectNeighborhood={(id) => handleSelectNeighborhood(id)}
                      onSelectMarker={(m) => setSelectedMarker(m)}
                    />
                  </Suspense>
                </ErrorBoundary>
              )}
            </GlassCard>

            <LocationInfoPanel
              neighborhood={selectedNeighborhood}
              selectedMarker={selectedMarker}
              markers={filteredMarkers}
              onClearMarker={() => setSelectedMarker(null)}
            />
          </div>
        </div>

        {/* Pulse Radar Preview */}
        <PulseRadar
          neighborhoods={neighborhoods}
          markers={filteredMarkers}
          selectedNeighborhoodId={selectedNeighborhoodId}
          isDemoMode={isDemoFallback}
        />
      </div>
    </section>
  );
}
