import { useMemo } from 'react';
import { Navigation } from 'lucide-react';
import type { DemoCivicMarker, PilotNeighborhood } from '../../types/pulse';
import { ISSUE_CATEGORY_META } from '../../utils/geoDemoData';

interface TwinMinimapProps {
  neighborhoods: PilotNeighborhood[];
  selectedNeighborhood: PilotNeighborhood | null;
  markers: DemoCivicMarker[];
  onSelectNeighborhood: (id: string) => void;
}

// Bounding box covering Visakhapatnam pilot corridors (Gajuwaka to MVP Colony)
const MIN_LAT = 17.675;
const MAX_LAT = 17.755;
const MIN_LNG = 83.195;
const MAX_LNG = 83.352;

function projectCoord(lat: number, lng: number): { x: number; y: number } {
  const x = ((lng - MIN_LNG) / (MAX_LNG - MIN_LNG)) * 180 + 10;
  const y = (1 - (lat - MIN_LAT) / (MAX_LAT - MIN_LAT)) * 120 + 10;
  return {
    x: Math.max(8, Math.min(192, x)),
    y: Math.max(8, Math.min(132, y)),
  };
}

export function TwinMinimap({
  neighborhoods,
  selectedNeighborhood,
  markers,
  onSelectNeighborhood,
}: TwinMinimapProps) {
  const projectedMarkers = useMemo(
    () =>
      markers.slice(0, 35).map((m) => ({
        id: m.id,
        color: ISSUE_CATEGORY_META[m.category].color,
        ...projectCoord(m.lat, m.lng),
      })),
    [markers]
  );

  return (
    <div
      className="w-52 sm:w-60 rounded-2xl bg-[#060913]/85 backdrop-blur-xl border border-white/15 shadow-[0_12px_40px_rgba(0,0,0,0.65)] p-3 pointer-events-auto"
      aria-label="Visakhapatnam Digital Twin Minimap"
    >
      <div className="flex items-center justify-between mb-2">
        <span className="inline-flex items-center gap-1.5 font-mono-telemetry text-[10px] uppercase tracking-wider text-[#00F0FF]">
          <Navigation className="w-3 h-3" aria-hidden="true" />
          Vizag Minimap
        </span>
        <span className="font-mono-telemetry text-[10px] text-[#94A3B8]">
          {selectedNeighborhood ? selectedNeighborhood.name : 'City Overview'}
        </span>
      </div>

      <div className="relative rounded-xl overflow-hidden bg-[#040711] border border-white/10">
        <svg viewBox="0 0 200 140" className="w-full h-28 sm:h-32 block">
          {/* Grid lines */}
          <defs>
            <pattern id="twin-mini-grid" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(0,240,255,0.08)" strokeWidth="0.6" />
            </pattern>
          </defs>
          <rect width="200" height="140" fill="url(#twin-mini-grid)" />

          {/* Bay of Bengal coastal water */}
          <path
            d="M 145 0 L 200 0 L 200 140 L 118 140 Q 134 95 152 60 T 145 0 Z"
            fill="rgba(0, 240, 255, 0.09)"
          />
          {/* Glowing coastline */}
          <path
            d="M 118 140 Q 134 95 152 60 T 145 0"
            fill="none"
            stroke="#00F0FF"
            strokeWidth="1.2"
            strokeOpacity="0.65"
          />

          {/* Arterial road schematic */}
          <path
            d="M 24 112 L 95 72 L 152 38"
            fill="none"
            stroke="#8B5CF6"
            strokeWidth="1"
            strokeOpacity="0.45"
            strokeDasharray="3 2"
          />

          {/* Issue marker dots */}
          {projectedMarkers.map((m) => (
            <circle key={m.id} cx={m.x} cy={m.y} r="1.8" fill={m.color} opacity="0.8" />
          ))}

          {/* Pilot neighborhood nodes */}
          {neighborhoods.map((n) => {
            const pt = projectCoord(n.lat, n.lng);
            const active = selectedNeighborhood?.id === n.id;
            return (
              <g
                key={n.id}
                onClick={() => onSelectNeighborhood(n.id)}
                className="cursor-pointer"
              >
                {active && (
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r="9"
                    fill="none"
                    stroke="#00F0FF"
                    strokeWidth="1"
                    strokeOpacity="0.85"
                  />
                )}
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={active ? 4 : 3}
                  fill={active ? '#00F0FF' : '#8B5CF6'}
                  stroke="#040711"
                  strokeWidth="1"
                />
                <text
                  x={pt.x}
                  y={pt.y - 6}
                  textAnchor="middle"
                  fill={active ? '#F8FAFC' : '#94A3B8'}
                  fontSize="6.5"
                  fontFamily="monospace"
                >
                  {n.name.split(' ')[0]}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
