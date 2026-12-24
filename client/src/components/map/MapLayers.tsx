import { Layers } from 'lucide-react';
import type { MapLayerVisibility } from '../../types/pulse';

interface MapLayersProps {
  layers: MapLayerVisibility;
  onToggleLayer: (key: keyof MapLayerVisibility) => void;
}

const LAYER_ITEMS: {
  key: keyof MapLayerVisibility;
  label: string;
  description: string;
  badge?: string;
}[] = [
  {
    key: 'markers',
    label: 'Civic Issue Markers',
    description: 'Clustered demonstration issue pins by category & status.',
    badge: 'Demo',
  },
  {
    key: 'heatmap',
    label: 'Report Density Heatmap',
    description: 'Spatial concentration of demonstration reports.',
    badge: 'Demo',
  },
  {
    key: 'pilotZones',
    label: 'Pilot Area Highlights',
    description: 'Approximate pilot exploration zones (not official boundaries).',
  },
  {
    key: 'environmentPlaceholder',
    label: 'Environmental Layer',
    description: 'Placeholder boundary for Phase 6 live AQI/weather feeds.',
    badge: 'Phase 6',
  },
  {
    key: 'trafficPlaceholder',
    label: 'Traffic Corridor Layer',
    description: 'Placeholder boundary for future traffic telemetry.',
    badge: 'Planned',
  },
];

export function MapLayers({ layers, onToggleLayer }: MapLayersProps) {
  return (
    <div className="space-y-2.5">
      <div className="flex items-center gap-2 text-xs font-mono-telemetry uppercase tracking-wider text-[#94A3B8]">
        <Layers className="w-3.5 h-3.5 text-[#8B5CF6]" aria-hidden="true" />
        <span>Map Layers</span>
      </div>

      <div className="space-y-2">
        {LAYER_ITEMS.map((item) => {
          const enabled = layers[item.key];
          return (
            <label
              key={item.key}
              className="flex items-start justify-between gap-3 rounded-xl bg-white/[0.03] border border-white/10 p-2.5 cursor-pointer hover:border-white/20 transition-colors"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-[#F8FAFC]">{item.label}</span>
                  {item.badge && (
                    <span className="text-[10px] font-mono-telemetry px-1.5 py-0.5 rounded bg-white/10 text-[#94A3B8]">
                      {item.badge}
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-[11px] text-[#94A3B8] leading-snug">{item.description}</p>
              </div>

              <input
                type="checkbox"
                checked={enabled}
                onChange={() => onToggleLayer(item.key)}
                className="mt-1 h-4 w-4 accent-[#00F0FF] cursor-pointer shrink-0"
              />
            </label>
          );
        })}
      </div>
    </div>
  );
}
