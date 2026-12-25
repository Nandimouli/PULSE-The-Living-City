import { useState } from 'react';
import {
  Activity,
  ArrowLeft,
  Box,
  Car,
  CloudRain,
  Compass,
  ExternalLink,
  Layers,
  Map as MapIcon,
  MapPin,
  Maximize2,
  Minimize2,
  Orbit,
  Plus,
  Minus,
  RotateCcw,
  RotateCw,
  SlidersHorizontal,
  Wind,
  Wrench,
  X,
} from 'lucide-react';
import type { DemoCivicMarker, PilotNeighborhood } from '../../types/pulse';
import { ISSUE_CATEGORY_META, ISSUE_STATUS_META } from '../../utils/geoDemoData';
import type { TwinLayerState } from './TwinHologramCanvas';
import { TwinMinimap } from './TwinMinimap';

interface TwinHudOverlayProps {
  twinMode: 'hologram' | 'geomap';
  onChangeTwinMode: (mode: 'hologram' | 'geomap') => void;
  neighborhoods: PilotNeighborhood[];
  selectedNeighborhood: PilotNeighborhood | null;
  onSelectNeighborhood: (id: string | null) => void;
  markers: DemoCivicMarker[];
  selectedMarker: DemoCivicMarker | null;
  onSelectMarker: (marker: DemoCivicMarker | null) => void;
  layers: TwinLayerState;
  onToggleLayer: (key: keyof TwinLayerState) => void;
  autoRotate: boolean;
  onToggleAutoRotate: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onRotateLeft: () => void;
  onRotateRight: () => void;
  onToggleTilt: () => void;
  onResetView: () => void;
  isDemoFallback: boolean;
  weatherSummary: { temp: number | null; condition: string; wind: number | null };
  aqiSummary: { aqi: number | null; category: string };
  onOpenReportDetails: (reportId: string) => void;
  onExit: () => void;
}

export function TwinHudOverlay({
  twinMode,
  onChangeTwinMode,
  neighborhoods,
  selectedNeighborhood,
  onSelectNeighborhood,
  markers,
  selectedMarker,
  onSelectMarker,
  layers,
  onToggleLayer,
  autoRotate,
  onToggleAutoRotate,
  isFullscreen,
  onToggleFullscreen,
  onZoomIn,
  onZoomOut,
  onRotateLeft,
  onRotateRight,
  onToggleTilt,
  onResetView,
  isDemoFallback,
  weatherSummary,
  aqiSummary,
  onOpenReportDetails,
  onExit,
}: TwinHudOverlayProps) {
  const [dockOpen, setDockOpen] = useState(true);

  const neighborhoodMarkerCount = selectedNeighborhood
    ? markers.filter((m) => m.neighborhoodId === selectedNeighborhood.id).length
    : markers.length;

  const layerItems: Array<{
    key: keyof TwinLayerState;
    label: string;
    tag: string;
    icon: typeof Activity;
    accent: string;
  }> = [
    {
      key: 'issues',
      label: 'Civic Issues',
      tag: isDemoFallback ? 'Demo' : 'Live',
      icon: MapPin,
      accent: 'text-[#00F0FF]',
    },
    {
      key: 'traffic',
      label: 'Traffic Flow',
      tag: 'Simulated',
      icon: Car,
      accent: 'text-[#FF4D6D]',
    },
    {
      key: 'weather',
      label: 'Weather',
      tag: 'Open-Meteo',
      icon: CloudRain,
      accent: 'text-[#38BDF8]',
    },
    {
      key: 'pollution',
      label: 'Pollution / AQI',
      tag: 'Modeled',
      icon: Wind,
      accent: 'text-[#8B5CF6]',
    },
    {
      key: 'infrastructure',
      label: 'Infrastructure',
      tag: 'Simulated',
      icon: Wrench,
      accent: 'text-[#10B981]',
    },
  ];

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-3 sm:p-5">
      {/* TOP BAR */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="pointer-events-auto flex items-center gap-2.5 px-3 py-2 rounded-2xl bg-[#060913]/85 backdrop-blur-xl border border-white/15 shadow-[0_8px_32px_rgba(0,0,0,0.55)]">
          <button
            type="button"
            onClick={onExit}
            aria-label="Exit Digital Twin"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-xs font-medium text-[#F8FAFC] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#00F0FF]" aria-hidden="true" />
            <span className="hidden sm:inline">Exit</span>
          </button>

          <div className="h-5 w-px bg-white/10" />

          <div>
            <p className="font-mono-telemetry text-[10px] uppercase tracking-[0.2em] text-[#00F0FF]">
              PULSE // DIGITAL TWIN
            </p>
            <p className="font-display text-xs sm:text-sm font-semibold text-[#F8FAFC]">
              Visakhapatnam 3D Spatial View
            </p>
          </div>
        </div>

        {/* Center/Right Mode Switcher + Live Telemetry */}
        <div className="pointer-events-auto flex flex-wrap items-center gap-2">
          <div className="flex items-center p-1 rounded-2xl bg-[#060913]/85 backdrop-blur-xl border border-white/15">
            <button
              type="button"
              onClick={() => onChangeTwinMode('hologram')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                twinMode === 'hologram'
                  ? 'bg-[#00F0FF]/15 text-[#00F0FF] border border-[#00F0FF]/35'
                  : 'text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
            >
              <Box className="w-3.5 h-3.5" aria-hidden="true" />
              <span>3D Twin</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeTwinMode('geomap')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                twinMode === 'geomap'
                  ? 'bg-[#8B5CF6]/20 text-[#C4B5FD] border border-[#8B5CF6]/40'
                  : 'text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
            >
              <MapIcon className="w-3.5 h-3.5" aria-hidden="true" />
              <span>3D Geo Map</span>
            </button>
          </div>

          <div className="hidden md:flex items-center gap-3 px-3.5 py-2 rounded-2xl bg-[#060913]/85 backdrop-blur-xl border border-white/15 text-xs font-mono-telemetry">
            <span className="inline-flex items-center gap-1.5 text-[#38BDF8]">
              <CloudRain className="w-3.5 h-3.5" aria-hidden="true" />
              {weatherSummary.temp != null ? `${weatherSummary.temp.toFixed(1)}°C` : '--'} ·{' '}
              {weatherSummary.condition}
            </span>
            <span className="h-3.5 w-px bg-white/15" />
            <span className="inline-flex items-center gap-1.5 text-[#10B981]">
              <Wind className="w-3.5 h-3.5" aria-hidden="true" />
              AQI {aqiSummary.aqi ?? '--'} ({aqiSummary.category})
            </span>
          </div>

          <button
            type="button"
            onClick={() => setDockOpen((v) => !v)}
            aria-label="Toggle Neighborhood & Layer Panel"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-[#060913]/85 backdrop-blur-xl border border-white/15 text-xs font-medium text-[#F8FAFC] hover:border-[#00F0FF]/45 transition-colors cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#00F0FF]" aria-hidden="true" />
            <span className="hidden sm:inline">{dockOpen ? 'Hide Controls' : 'Layers & Zones'}</span>
          </button>
        </div>
      </div>

      {/* MIDDLE ROW: LEFT DOCK + RIGHT FLOATING CONTROLS */}
      <div className="flex items-start justify-between gap-3 my-auto py-3 overflow-hidden">
        {/* Left Glassmorphism Dock */}
        {dockOpen ? (
          <aside className="pointer-events-auto w-64 sm:w-72 max-h-[64vh] overflow-y-auto rounded-2xl bg-[#060913]/85 backdrop-blur-xl border border-white/15 shadow-[0_14px_40px_rgba(0,0,0,0.65)] p-3.5 space-y-4">
            {/* Neighborhoods */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono-telemetry text-[10px] uppercase tracking-wider text-[#00F0FF]">
                  Pilot Neighborhoods
                </span>
                {selectedNeighborhood && (
                  <button
                    type="button"
                    onClick={() => onSelectNeighborhood(null)}
                    className="text-[10px] font-mono-telemetry text-[#94A3B8] hover:text-[#F8FAFC] cursor-pointer"
                  >
                    All Vizag
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {neighborhoods.map((n) => {
                  const active = selectedNeighborhood?.id === n.id;
                  return (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => onSelectNeighborhood(active ? null : n.id)}
                      className={`px-2.5 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                        active
                          ? 'bg-[#00F0FF]/15 border border-[#00F0FF]/50 text-[#00F0FF] shadow-[0_0_12px_rgba(0,240,255,0.2)]'
                          : 'bg-white/[0.04] border border-white/10 text-[#CBD5E1] hover:border-white/25'
                      }`}
                    >
                      {n.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Layers */}
            <div>
              <div className="flex items-center gap-1.5 mb-2">
                <Layers className="w-3.5 h-3.5 text-[#8B5CF6]" aria-hidden="true" />
                <span className="font-mono-telemetry text-[10px] uppercase tracking-wider text-[#94A3B8]">
                  Digital Twin Layers
                </span>
              </div>
              <div className="space-y-1.5">
                {layerItems.map((item) => {
                  const Icon = item.icon;
                  const active = layers[item.key];
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => onToggleLayer(item.key)}
                      className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl border text-xs transition-colors cursor-pointer ${
                        active
                          ? 'bg-white/[0.08] border-white/25 text-[#F8FAFC]'
                          : 'bg-white/[0.02] border-white/[0.06] text-[#64748B] hover:text-[#94A3B8]'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2">
                        <Icon className={`w-3.5 h-3.5 ${active ? item.accent : 'text-[#64748B]'}`} aria-hidden="true" />
                        <span>{item.label}</span>
                      </span>
                      <span className="font-mono-telemetry text-[10px] px-1.5 py-0.5 rounded bg-black/40 text-[#94A3B8]">
                        {item.tag}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <p className="text-[10px] leading-relaxed text-[#64748B] border-t border-white/10 pt-2.5">
              3D buildings, traffic &amp; infrastructure are illustrative layers. Coordinates and
              weather reflect Visakhapatnam data.
            </p>
          </aside>
        ) : (
          <div />
        )}

        {/* Right Floating Camera Controls */}
        <div className="pointer-events-auto flex flex-col gap-1.5 p-1.5 rounded-2xl bg-[#060913]/85 backdrop-blur-xl border border-white/15 shadow-[0_12px_36px_rgba(0,0,0,0.6)]">
          <button
            type="button"
            onClick={onZoomIn}
            title="Zoom In"
            aria-label="Zoom In"
            className="w-9 h-9 rounded-xl flex items-center justify-center text-[#F8FAFC] hover:bg-[#00F0FF]/15 hover:text-[#00F0FF] transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onZoomOut}
            title="Zoom Out"
            aria-label="Zoom Out"
            className="w-9 h-9 rounded-xl flex items-center justify-center text-[#F8FAFC] hover:bg-[#00F0FF]/15 hover:text-[#00F0FF] transition-colors cursor-pointer"
          >
            <Minus className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onRotateLeft}
            title="Rotate Left"
            aria-label="Rotate Left"
            className="w-9 h-9 rounded-xl flex items-center justify-center text-[#F8FAFC] hover:bg-[#8B5CF6]/20 hover:text-[#C4B5FD] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onRotateRight}
            title="Rotate Right"
            aria-label="Rotate Right"
            className="w-9 h-9 rounded-xl flex items-center justify-center text-[#F8FAFC] hover:bg-[#8B5CF6]/20 hover:text-[#C4B5FD] transition-colors cursor-pointer"
          >
            <RotateCw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onToggleTilt}
            title="Toggle Camera Tilt"
            aria-label="Toggle Camera Tilt"
            className="w-9 h-9 rounded-xl flex items-center justify-center text-[#F8FAFC] hover:bg-[#00F0FF]/15 hover:text-[#00F0FF] transition-colors cursor-pointer"
          >
            <Compass className="w-4 h-4" />
          </button>
          {twinMode === 'hologram' && (
            <button
              type="button"
              onClick={onToggleAutoRotate}
              title="Toggle Auto-Orbit"
              aria-label="Toggle Auto-Orbit"
              className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                autoRotate
                  ? 'bg-[#10B981]/20 text-[#10B981]'
                  : 'text-[#94A3B8] hover:bg-white/10 hover:text-[#F8FAFC]'
              }`}
            >
              <Orbit className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onResetView}
            title="Reset Camera"
            aria-label="Reset Camera"
            className="w-9 h-9 rounded-xl flex items-center justify-center text-[#94A3B8] hover:bg-white/10 hover:text-[#F8FAFC] transition-colors cursor-pointer text-[10px] font-mono-telemetry"
          >
            RST
          </button>
          <button
            type="button"
            onClick={onToggleFullscreen}
            title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
            aria-label={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
            className="w-9 h-9 rounded-xl flex items-center justify-center text-[#F8FAFC] hover:bg-white/10 transition-colors cursor-pointer"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* BOTTOM ROW: GLASSMORPHISM INFO PANEL + MINIMAP */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-end justify-between gap-3">
        {/* Selected Marker or Neighborhood Glassmorphism Panel */}
        <div className="pointer-events-auto max-w-md w-full rounded-2xl bg-[#060913]/85 backdrop-blur-xl border border-white/15 shadow-[0_12px_40px_rgba(0,0,0,0.65)] p-3.5 sm:p-4">
          {selectedMarker ? (
            <div className="space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="px-2 py-0.5 rounded-full text-[10px] font-mono-telemetry uppercase"
                    style={{
                      backgroundColor: `${ISSUE_CATEGORY_META[selectedMarker.category].color}22`,
                      color: ISSUE_CATEGORY_META[selectedMarker.category].color,
                    }}
                  >
                    {ISSUE_CATEGORY_META[selectedMarker.category].label}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-mono-telemetry ${
                      ISSUE_STATUS_META[selectedMarker.status].bgClass
                    }`}
                  >
                    <span
                      className="w-1.5 h-1.5 rounded-full animate-ping"
                      style={{ backgroundColor: ISSUE_STATUS_META[selectedMarker.status].color }}
                    />
                    {ISSUE_STATUS_META[selectedMarker.status].label}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectMarker(null)}
                  aria-label="Close marker details"
                  className="text-[#94A3B8] hover:text-[#F8FAFC] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <h3 className="font-display text-sm sm:text-base font-semibold text-[#F8FAFC]">
                {selectedMarker.title}
              </h3>
              <p className="text-xs text-[#94A3B8] line-clamp-2">{selectedMarker.description}</p>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] font-mono-telemetry text-[#64748B]">
                <span>
                  {selectedMarker.lat.toFixed(4)}° N, {selectedMarker.lng.toFixed(4)}° E ·{' '}
                  {selectedMarker.upvotes} confirmations
                </span>
                {!selectedMarker.id.startsWith('demo-') && (
                  <button
                    type="button"
                    onClick={() => onOpenReportDetails(selectedMarker.id)}
                    className="inline-flex items-center gap-1 text-[#00F0FF] hover:underline cursor-pointer"
                  >
                    <span>Full Report</span>
                    <ExternalLink className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse" />
                  <span className="font-mono-telemetry text-[10px] uppercase tracking-wider text-[#00F0FF]">
                    {selectedNeighborhood
                      ? `${selectedNeighborhood.name} · ${selectedNeighborhood.zoneLabel}`
                      : 'Visakhapatnam Pilot Overview'}
                  </span>
                </div>
                <p className="text-xs text-[#CBD5E1] line-clamp-2">
                  {selectedNeighborhood
                    ? selectedNeighborhood.description
                    : 'Select any pilot neighborhood or click a glowing marker to inspect civic telemetry.'}
                </p>
                <p className="font-mono-telemetry text-[11px] text-[#94A3B8]">
                  Active Markers: <span className="text-[#F8FAFC]">{neighborhoodMarkerCount}</span>
                  {selectedNeighborhood && (
                    <>
                      {' '}
                      · Pulse Score:{' '}
                      <span className="text-[#10B981]">{selectedNeighborhood.healthScore}/100</span>
                    </>
                  )}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Floating Minimap */}
        <div className="hidden sm:block">
          <TwinMinimap
            neighborhoods={neighborhoods}
            selectedNeighborhood={selectedNeighborhood}
            markers={markers}
            onSelectNeighborhood={(id) => {
              onSelectNeighborhood(id);
              onSelectMarker(null);
            }}
          />
        </div>
      </div>
    </div>
  );
}
