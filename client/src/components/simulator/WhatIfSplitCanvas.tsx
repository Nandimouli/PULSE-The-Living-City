import { useMemo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import type { DemoCivicMarker, PilotNeighborhood } from '../../types/pulse';
import { ISSUE_CATEGORY_META } from '../../utils/geoDemoData';

interface WhatIfSplitCanvasProps {
  neighborhoods: PilotNeighborhood[];
  reports: DemoCivicMarker[];
  selectedNeighborhoodId: string;
  affectedIds: Set<string>;
  activating: boolean;
}

const MIN_LAT = 17.675;
const MAX_LAT = 17.755;
const MIN_LNG = 83.195;
const MAX_LNG = 83.352;

function project(lat: number, lng: number) {
  const x = ((lng - MIN_LNG) / (MAX_LNG - MIN_LNG)) * 280 + 20;
  const y = (1 - (lat - MIN_LAT) / (MAX_LAT - MIN_LAT)) * 150 + 15;
  return {
    x: Math.max(14, Math.min(306, x)),
    y: Math.max(14, Math.min(166, y)),
  };
}

function ScenarioMapPane({
  title,
  badge,
  badgeColor,
  neighborhoods,
  reports,
  selectedNeighborhoodId,
  affectedIds,
  mode,
  activating,
  reducedMotion,
}: {
  title: string;
  badge: string;
  badgeColor: string;
  neighborhoods: PilotNeighborhood[];
  reports: DemoCivicMarker[];
  selectedNeighborhoodId: string;
  affectedIds: Set<string>;
  mode: 'current' | 'scenario';
  activating: boolean;
  reducedMotion: boolean;
}) {
  const markers = useMemo(
    () =>
      reports.slice(0, 32).map((r) => {
        const pt = project(r.lat, r.lng);
        const isResolvedCurrent = r.status === 'resolved';
        const isAffected = affectedIds.has(r.id);
        const resolvedInView = mode === 'scenario' ? isResolvedCurrent || isAffected : isResolvedCurrent;
        const catColor = ISSUE_CATEGORY_META[r.category].color;
        return {
          id: r.id,
          ...pt,
          isAffected,
          color: resolvedInView ? '#10B981' : catColor,
        };
      }),
    [reports, affectedIds, mode]
  );

  return (
    <div className="relative rounded-2xl overflow-hidden bg-[#040711] border border-white/15">
      <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-white/10 bg-white/[0.03]">
        <span className="font-display text-xs sm:text-sm font-semibold text-[#F8FAFC]">{title}</span>
        <span
          className="px-2 py-0.5 rounded-full text-[10px] font-mono-telemetry uppercase"
          style={{ backgroundColor: `${badgeColor}20`, color: badgeColor }}
        >
          {badge}
        </span>
      </div>

      <div className="relative">
        <svg viewBox="0 0 320 180" className="w-full h-48 sm:h-56 block">
          <defs>
            <pattern id={`sim-grid-${mode}`} width="20" height="20" patternUnits="userSpaceOnUse">
              <path
                d="M 20 0 L 0 0 0 20"
                fill="none"
                stroke={mode === 'scenario' ? 'rgba(16,185,129,0.12)' : 'rgba(0,240,255,0.09)'}
                strokeWidth="0.6"
              />
            </pattern>
          </defs>
          <rect width="320" height="180" fill={`url(#sim-grid-${mode})`} />

          {/* Coastline */}
          <path
            d="M 232 0 L 320 0 L 320 180 L 195 180 Q 220 120 245 78 T 232 0 Z"
            fill="rgba(0, 240, 255, 0.08)"
          />
          <path
            d="M 195 180 Q 220 120 245 78 T 232 0"
            fill="none"
            stroke="#00F0FF"
            strokeWidth="1.2"
            strokeOpacity="0.6"
          />

          {/* Neighborhood Zones */}
          {neighborhoods.map((n) => {
            const pt = project(n.lat, n.lng);
            const highlighted =
              selectedNeighborhoodId === 'all' || selectedNeighborhoodId === n.id;
            return (
              <g key={n.id}>
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={highlighted ? 16 : 10}
                  fill={
                    mode === 'scenario' && highlighted
                      ? 'rgba(16,185,129,0.14)'
                      : highlighted
                        ? 'rgba(139,92,246,0.12)'
                        : 'transparent'
                  }
                  stroke={mode === 'scenario' && highlighted ? '#10B981' : '#8B5CF6'}
                  strokeWidth={highlighted ? 1.2 : 0.6}
                  strokeDasharray="3 2"
                />
                <text
                  x={pt.x}
                  y={pt.y - 13}
                  textAnchor="middle"
                  fill="#94A3B8"
                  fontSize="7"
                  fontFamily="monospace"
                >
                  {n.name.split(' ')[0]}
                </text>
              </g>
            );
          })}

          {/* Markers */}
          {markers.map((m) => (
            <g key={m.id}>
              {mode === 'scenario' && m.isAffected && (
                <circle
                  cx={m.x}
                  cy={m.y}
                  r="8"
                  fill="none"
                  stroke="#10B981"
                  strokeWidth="1"
                  opacity="0.7"
                />
              )}
              <circle cx={m.x} cy={m.y} r="3.2" fill={m.color} stroke="#040711" strokeWidth="1" />
            </g>
          ))}
        </svg>

        {/* Cinematic Activation Sweep */}
        {mode === 'scenario' && activating && !reducedMotion && (
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: '200%' }}
            transition={{ duration: 0.9, ease: 'easeInOut' }}
            className="absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-[#10B981]/35 to-transparent pointer-events-none"
          />
        )}
      </div>
    </div>
  );
}

export function WhatIfSplitCanvas({
  neighborhoods,
  reports,
  selectedNeighborhoodId,
  affectedIds,
  activating,
}: WhatIfSplitCanvasProps) {
  const reducedMotion = Boolean(useReducedMotion());

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <ScenarioMapPane
        title="Current City State"
        badge="Baseline"
        badgeColor="#00F0FF"
        neighborhoods={neighborhoods}
        reports={reports}
        selectedNeighborhoodId={selectedNeighborhoodId}
        affectedIds={affectedIds}
        mode="current"
        activating={activating}
        reducedMotion={reducedMotion}
      />
      <ScenarioMapPane
        title="Hypothetical Scenario State"
        badge="Simulated"
        badgeColor="#10B981"
        neighborhoods={neighborhoods}
        reports={reports}
        selectedNeighborhoodId={selectedNeighborhoodId}
        affectedIds={affectedIds}
        mode="scenario"
        activating={activating}
        reducedMotion={reducedMotion}
      />
    </div>
  );
}
