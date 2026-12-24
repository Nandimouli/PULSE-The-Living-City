import { useMemo, useState } from 'react';
import type { AdminReportRow } from '../../services/adminService';
import type { DemoCivicMarker, IssueCategory, IssueStatus } from '../../types/pulse';
import { PILOT_NEIGHBORHOODS } from '../../utils/geoDemoData';
import { GlassCard } from '../common/GlassCard';
import { CityMap } from '../map/CityMap';
import { LocationInfoPanel } from '../panels/LocationInfoPanel';

interface AdminCityMapProps {
  reports: AdminReportRow[];
}

function mapAdminStatus(status: string): IssueStatus {
  const s = status.toLowerCase();
  if (s === 'verified' || s === 'assigned') return 'verified';
  if (s === 'in progress') return 'in_progress';
  if (s === 'resolved') return 'resolved';
  return 'pending';
}

export function AdminCityMap({ reports }: AdminCityMapProps) {
  const [statusFilter, setStatusFilter] = useState('');
  const [onlyCritical, setOnlyCritical] = useState(false);
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [selectedMarker, setSelectedMarker] = useState<DemoCivicMarker | null>(null);
  const [selectedNbId, setSelectedNbId] = useState<string | null>(null);

  const markers: DemoCivicMarker[] = useMemo(() => {
    return reports
      .filter((r) => (!statusFilter ? true : r.status === statusFilter))
      .filter((r) => (!onlyCritical ? true : r.priority === 'critical' || r.priority === 'high'))
      .map((r) => ({
        id: r.id,
        neighborhoodId: r.neighborhood_id ?? 'rk-beach',
        title: `${r.report_code} · ${r.title}`,
        description: r.description,
        category: (r.category as IssueCategory) || 'infrastructure',
        status: mapAdminStatus(r.status),
        severity: r.priority === 'critical' || r.priority === 'high' ? 'high' : 'medium',
        lat: r.latitude,
        lng: r.longitude,
        upvotes: 0,
        reportedAt: new Date(r.created_at).toLocaleDateString(),
        isDemo: true,
      }));
  }, [reports, statusFilter, onlyCritical]);

  const selectedNb = PILOT_NEIGHBORHOODS.find((n) => n.id === selectedNbId) ?? null;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-[#F8FAFC]">Admin City Map (2D)</h2>
          <p className="text-xs text-[#94A3B8]">
            Lightweight MapLibre operational view (3D assets excluded for performance)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Admin map status filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl bg-[#0D1326] border border-white/15 px-3 py-1.5 text-xs text-[#F8FAFC]"
          >
            <option value="">All Statuses</option>
            {['Submitted', 'Under Review', 'Verified', 'Assigned', 'In Progress', 'Resolved'].map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>

          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.05] border border-white/10 text-xs text-[#F8FAFC] cursor-pointer">
            <input
              type="checkbox"
              checked={onlyCritical}
              onChange={() => setOnlyCritical((v) => !v)}
              className="accent-[#FF4D6D]"
            />
            <span>High / Critical Only</span>
          </label>

          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.05] border border-white/10 text-xs text-[#F8FAFC] cursor-pointer">
            <input
              type="checkbox"
              checked={showHeatmap}
              onChange={() => setShowHeatmap((v) => !v)}
              className="accent-[#00F0FF]"
            />
            <span>Heatmap</span>
          </label>
        </div>
      </div>

      <GlassCard interactive={false} className="p-2.5">
        <CityMap
          neighborhoods={PILOT_NEIGHBORHOODS}
          selectedNeighborhood={selectedNb}
          markers={markers}
          layers={{
            markers: true,
            heatmap: showHeatmap,
            pilotZones: true,
            environmentPlaceholder: false,
            trafficPlaceholder: false,
          }}
          onSelectMarker={setSelectedMarker}
          onSelectNeighborhood={(id) => setSelectedNbId(id)}
        />
      </GlassCard>

      <LocationInfoPanel
        neighborhood={selectedNb}
        selectedMarker={selectedMarker}
        markers={markers}
        onClearMarker={() => setSelectedMarker(null)}
      />
    </div>
  );
}
