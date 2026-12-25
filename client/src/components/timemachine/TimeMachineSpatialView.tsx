import { useMemo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import type { PilotNeighborhood } from '../../types/pulse';
import { ISSUE_CATEGORY_META } from '../../utils/geoDemoData';

export interface TimeMachineMarkerItem {
  id: string;
  title: string;
  category: string;
  historicalStatus: 'resolved' | 'active';
  currentStatus: string;
  neighborhoodName: string;
  neighborhoodSlug: string;
  lat: number;
  lng: number;
}

interface TimeMachineSpatialViewProps {
  neighborhoods: PilotNeighborhood[];
  selectedNeighborhoodSlug: string;
  markers: TimeMachineMarkerItem[];
  onSelectNeighborhood: (slug: string) => void;
}

const MIN_LAT = 17.675;
const MAX_LAT = 17.755;
const MIN_LNG = 83.195;
const MAX_LNG = 83.352;

function project(lat: number, lng: number) {
  const x = ((lng - MIN_LNG) / (MAX_LNG - MIN_LNG)) * 340 + 20;
  const y = (1 - (lat - MIN_LAT) / (MAX_LAT - MIN_LAT)) * 180 + 15;
  return {
    x: Math.max(16, Math.min(364, x)),
    y: Math.max(16, Math.min(194, y)),
  };
}

export function TimeMachineSpatialView({
  neighborhoods,
  selectedNeighborhoodSlug,
  markers,
  onSelectNeighborhood,
}: TimeMachineSpatialViewProps) {
  const reducedMotion = Boolean(useReducedMotion());

  const projectedMarkers = useMemo(
    () =>
      markers.slice(0, 30).map((m) => {
        const pt = project(m.lat, m.lng);
        const catMeta =
          ISSUE_CATEGORY_META[m.category as keyof typeof ISSUE_CATEGORY_META];
        return {
          ...m,
          ...pt,
          color: m.historicalStatus === 'resolved' ? '#10B981' : catMeta?.color ?? '#00F0FF',
        };
      }),
    [markers]
  );

  return (
    <div className="relative rounded-2xl overflow-hidden bg-[#040711] border border-white/10">
      <svg
        viewBox="0 0 380 210"
        className="w-full h-52 sm:h-60 block"
        role="img"
        aria-label="Historical Visakhapatnam spatial snapshot map"
      >
        <defs>
          <pattern id="tm-grid" width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 24 0 L 0 0 0 24" fill="none" stroke="rgba(139,92,246,0.12)" strokeWidth="0.6" />
          </pattern>
        </defs>
        <rect width="380" height="210" fill="url(#tm-grid)" />

        {/* Bay of Bengal shoreline */}
        <path
          d="M 275 0 L 380 0 L 380 210 L 225 210 Q 258 145 288 92 T 275 0 Z"
          fill="rgba(0, 240, 255, 0.08)"
        />
        <path
          d="M 225 210 Q 258 145 288 92 T 275 0"
          fill="none"
          stroke="#00F0FF"
          strokeWidth="1.5"
          strokeOpacity="0.6"
        />

        {/* Pilot Neighborhood Nodes */}
        {neighborhoods.map((n) => {
          const pt = project(n.lat, n.lng);
          const active = selectedNeighborhoodSlug === n.id;
          return (
            <g
              key={n.id}
              onClick={() => onSelectNeighborhood(active ? 'all' : n.id)}
              className="cursor-pointer"
            >
              <circle
                cx={pt.x}
                cy={pt.y}
                r={active ? 16 : 11}
                fill={active ? 'rgba(0,240,255,0.16)' : 'rgba(139,92,246,0.08)'}
                stroke={active ? '#00F0FF' : '#8B5CF6'}
                strokeWidth={active ? 1.5 : 0.9}
                strokeDasharray="3 2"
              />
              <text
                x={pt.x}
                y={pt.y - 14}
                textAnchor="middle"
                fill={active ? '#00F0FF' : '#94A3B8'}
                fontSize="8"
                fontFamily="monospace"
              >
                {n.name}
              </text>
            </g>
          );
        })}

        {/* Animated Historical Markers */}
        {projectedMarkers.map((m) => (
          <motion.g
            key={m.id}
            initial={reducedMotion ? false : { scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.3 }}
          >
            <circle cx={m.x} cy={m.y} r="6.5" fill={m.color} opacity="0.22" />
            <circle cx={m.x} cy={m.y} r="3.2" fill={m.color} stroke="#040711" strokeWidth="1" />
          </motion.g>
        ))}
      </svg>

      <div className="absolute bottom-2.5 left-3 right-3 flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono-telemetry text-[#94A3B8] pointer-events-none">
        <span>Click any corridor to filter snapshot</span>
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-[#10B981]" /> Resolved
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-[#00F0FF]" /> Active / Open
          </span>
        </div>
      </div>
    </div>
  );
}
