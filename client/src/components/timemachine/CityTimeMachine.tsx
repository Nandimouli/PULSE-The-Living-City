import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Flag,
  Pause,
  Play,
  RotateCcw,
  Sliders,
  SlidersHorizontal,
} from 'lucide-react';
import {
  fetchTimeMachineSnapshots,
  fetchTimeMachineState,
  runScenarioSimulation,
  type TimeMachineDateState,
} from '../../services/intelligenceService';
import { DEMO_CIVIC_MARKERS, PILOT_NEIGHBORHOODS } from '../../utils/geoDemoData';
import { GlassCard } from '../common/GlassCard';
import { PulseButton } from '../common/PulseButton';
import { SectionHeading } from '../common/SectionHeading';
import { DataSourceIndicator } from '../intelligence/DataSourceIndicator';
import {
  TimeMachineSpatialView,
  type TimeMachineMarkerItem,
} from './TimeMachineSpatialView';

type Mode = 'past' | 'present' | 'future';

interface SnapshotNode {
  date: string;
  total_reports: number;
  resolved_reports: number;
  milestone?: string;
}

const DEMO_TIMELINE_SNAPSHOTS: SnapshotNode[] = [
  { date: '2026-12-01', total_reports: 4, resolved_reports: 0, milestone: 'Pilot Launch Baseline' },
  { date: '2026-12-06', total_reports: 7, resolved_reports: 2, milestone: 'RK Beach Lighting Fix' },
  { date: '2026-12-12', total_reports: 10, resolved_reports: 5, milestone: 'Dwaraka Nagar Drainage' },
  { date: '2026-12-18', total_reports: 13, resolved_reports: 8, milestone: '50%+ Resolution Milestone' },
  { date: '2026-12-24', total_reports: 15, resolved_reports: 11, milestone: 'Coastal Corridor Surge' },
];

const DEFAULT_SIM = {
  resolutionRatePct: 75,
  avgResolutionHours: 36,
  participationMultiplier: 1.2,
  newReportsPerWeek: 24,
};

export function CityTimeMachine({ onOpenSimulator }: { onOpenSimulator?: () => void }) {
  const [mode, setMode] = useState<Mode>('past');
  const [snapshots, setSnapshots] = useState<SnapshotNode[]>([]);
  const [dbConnected, setDbConnected] = useState(false);
  const [isDemoTimeline, setIsDemoTimeline] = useState(false);
  const [sliderIdx, setSliderIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [selectedNeighborhood, setSelectedNeighborhood] = useState<string>('all');
  const [dateState, setDateState] = useState<TimeMachineDateState | null>(null);
  const [compareSliderPct, setCompareSliderPct] = useState(50);

  const [simInput, setSimInput] = useState(DEFAULT_SIM);
  const [simResult, setSimResult] = useState<{
    disclaimer: string;
    outcomes: {
      simulatedHealthScore: number;
      projectedWeeklyResolved: number;
      projectedBacklogDelta: number;
    };
    limitations: string[];
  } | null>(null);
  const [simLoading, setSimLoading] = useState(false);

  useEffect(() => {
    fetchTimeMachineSnapshots()
      .then((res) => {
        setDbConnected(res.databaseConnected);
        if (res.databaseConnected && res.snapshots.length >= 2) {
          setSnapshots(res.snapshots);
          setIsDemoTimeline(false);
          setSliderIdx(res.snapshots.length - 1);
        } else {
          setSnapshots(DEMO_TIMELINE_SNAPSHOTS);
          setIsDemoTimeline(true);
          setSliderIdx(DEMO_TIMELINE_SNAPSHOTS.length - 1);
        }
      })
      .catch(() => {
        setDbConnected(false);
        setSnapshots(DEMO_TIMELINE_SNAPSHOTS);
        setIsDemoTimeline(true);
        setSliderIdx(DEMO_TIMELINE_SNAPSHOTS.length - 1);
      });
  }, []);

  const activeSnap = snapshots[sliderIdx];

  useEffect(() => {
    if (!activeSnap || isDemoTimeline || !dbConnected) return;
    fetchTimeMachineState(activeSnap.date, selectedNeighborhood)
      .then(setDateState)
      .catch(() => setDateState(null));
  }, [activeSnap, isDemoTimeline, dbConnected, selectedNeighborhood]);

  useEffect(() => {
    if (!playing || snapshots.length <= 1) return;
    const timer = window.setInterval(() => {
      setSliderIdx((idx) => {
        if (idx + 1 >= snapshots.length) {
          setPlaying(false);
          return idx;
        }
        return idx + 1;
      });
    }, 1250);
    return () => window.clearInterval(timer);
  }, [playing, snapshots.length]);

  const historicalMarkers = useMemo<TimeMachineMarkerItem[]>(() => {
    if (!isDemoTimeline && dateState?.reports) {
      return dateState.reports;
    }
    const maxCount = activeSnap?.total_reports ?? DEMO_CIVIC_MARKERS.length;
    const resolvedTarget = activeSnap?.resolved_reports ?? 0;
    return DEMO_CIVIC_MARKERS.slice(0, maxCount)
      .filter((m) => selectedNeighborhood === 'all' || m.neighborhoodId === selectedNeighborhood)
      .map((m, idx) => ({
        id: m.id,
        title: m.title,
        category: m.category,
        historicalStatus: idx < resolvedTarget ? 'resolved' : 'active',
        currentStatus: m.status,
        neighborhoodName:
          PILOT_NEIGHBORHOODS.find((n) => n.id === m.neighborhoodId)?.name ?? 'Visakhapatnam',
        neighborhoodSlug: m.neighborhoodId,
        lat: m.lat,
        lng: m.lng,
      }));
  }, [isDemoTimeline, dateState, activeSnap, selectedNeighborhood]);

  const stats = useMemo(() => {
    if (!isDemoTimeline && dateState?.summary) {
      const rate = dateState.summary.resolutionRatePct;
      return {
        total: dateState.summary.totalReports,
        resolved: dateState.summary.resolvedReports,
        unresolved: dateState.summary.unresolvedReports,
        rate,
        healthScore: Math.min(100, Math.round(45 + rate * 0.55)),
      };
    }
    const total = historicalMarkers.length;
    const resolved = historicalMarkers.filter((m) => m.historicalStatus === 'resolved').length;
    const unresolved = total - resolved;
    const rate = total > 0 ? Math.round((resolved / total) * 100) : 0;
    return {
      total,
      resolved,
      unresolved,
      rate,
      healthScore: Math.min(100, Math.round(45 + rate * 0.55)),
    };
  }, [isDemoTimeline, dateState, historicalMarkers]);

  const genuinePhotoReport = useMemo(
    () => (!isDemoTimeline && dateState?.reports.find((r) => r.hasPhoto)) || null,
    [isDemoTimeline, dateState]
  );

  const handleReplay = () => {
    setSliderIdx(0);
    setPlaying(true);
  };

  const handleSimulate = async () => {
    setSimLoading(true);
    try {
      const res = await runScenarioSimulation(simInput);
      setSimResult(res);
    } finally {
      setSimLoading(false);
    }
  };

  const handleResetSim = () => {
    setSimInput(DEFAULT_SIM);
    setSimResult(null);
  };

  return (
    <section id="time-machine" className="relative py-20 sm:py-28 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <SectionHeading
          eyebrow="City Time Machine"
          badge="Past · Present · Future"
          title="Explore Urban Evolution &amp; What-If Scenarios"
          description="Scrub through historical city snapshots, compare past vs. current civic report statuses, inspect neighborhood trajectories, or run deterministic Future simulations."
        />

        <GlassCard interactive={false} className="p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-white/10">
            <div className="flex items-center gap-2.5 text-sm font-mono-telemetry text-[#00F0FF]">
              <Clock className="w-4 h-4" aria-hidden="true" />
              <span>Temporal Mode</span>
            </div>

            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Time Machine mode">
              {(
                [
                  { id: 'past', label: 'Past (Timeline)' },
                  { id: 'present', label: 'Present (Current)' },
                  { id: 'future', label: 'Future (What-If Sim)' },
                ] as { id: Mode; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={mode === tab.id}
                  onClick={() => {
                    setMode(tab.id);
                    setPlaying(false);
                  }}
                  className={`min-h-[40px] px-4 py-1.5 rounded-full font-mono-telemetry text-xs sm:text-sm cursor-pointer transition-colors ${
                    mode === tab.id
                      ? 'bg-[#8B5CF6] text-[#F8FAFC] font-semibold shadow-[0_0_20px_rgba(139,92,246,0.35)]'
                      : 'bg-white/[0.05] text-[#94A3B8] hover:text-[#F8FAFC]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {mode === 'past' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-display text-xl font-bold text-[#F8FAFC]">
                    Historical City Timeline
                  </h3>
                  <p className="text-xs text-[#94A3B8] mt-0.5">
                    {isDemoTimeline
                      ? 'Insufficient multi-day PostgreSQL history yet — displaying clearly labelled Demonstration Timeline.'
                      : 'Showing verified PostgreSQL historical snapshots and status progression.'}
                  </p>
                </div>
                <DataSourceIndicator
                  kind={isDemoTimeline ? 'simulated' : 'historical'}
                  customLabel={isDemoTimeline ? 'Demonstration Timeline' : 'Historical DB'}
                />
              </div>

              {/* Neighborhood Filter Pills */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedNeighborhood('all')}
                  className={`px-3 py-1.5 rounded-full text-xs font-mono-telemetry transition-colors cursor-pointer ${
                    selectedNeighborhood === 'all'
                      ? 'bg-[#00F0FF]/15 border border-[#00F0FF]/45 text-[#00F0FF]'
                      : 'bg-white/[0.04] border border-white/10 text-[#94A3B8] hover:text-[#F8FAFC]'
                  }`}
                >
                  All Visakhapatnam
                </button>
                {PILOT_NEIGHBORHOODS.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => setSelectedNeighborhood(n.id)}
                    className={`px-3 py-1.5 rounded-full text-xs font-mono-telemetry transition-colors cursor-pointer ${
                      selectedNeighborhood === n.id
                        ? 'bg-[#00F0FF]/15 border border-[#00F0FF]/45 text-[#00F0FF]'
                        : 'bg-white/[0.04] border border-white/10 text-[#94A3B8] hover:text-[#F8FAFC]'
                    }`}
                  >
                    {n.name}
                  </button>
                ))}
              </div>

              {/* Futuristic Horizontal Timeline & Milestone Markers */}
              <div className="rounded-2xl bg-[#040711]/85 border border-white/10 p-4 sm:p-5 space-y-4">
                <div className="relative flex items-center justify-between gap-2 overflow-x-auto pb-2">
                  <div className="absolute left-4 right-4 top-4 h-0.5 bg-gradient-to-r from-[#00F0FF]/40 via-[#8B5CF6]/60 to-[#10B981]/50 pointer-events-none" />
                  {snapshots.map((snap, idx) => {
                    const active = idx === sliderIdx;
                    return (
                      <button
                        key={snap.date}
                        type="button"
                        onClick={() => {
                          setPlaying(false);
                          setSliderIdx(idx);
                        }}
                        className="relative z-10 flex flex-col items-center min-w-[82px] group cursor-pointer"
                      >
                        <span
                          className={`w-8 h-8 rounded-full flex items-center justify-center border transition-all ${
                            active
                              ? 'bg-[#00F0FF] text-[#040711] border-[#00F0FF] shadow-[0_0_18px_rgba(0,240,255,0.65)] scale-110'
                              : idx < sliderIdx
                                ? 'bg-[#8B5CF6]/30 text-[#C4B5FD] border-[#8B5CF6]'
                                : 'bg-[#0B1221] text-[#94A3B8] border-white/20 group-hover:border-[#00F0FF]/50'
                          }`}
                        >
                          <Flag className="w-3.5 h-3.5" aria-hidden="true" />
                        </span>
                        <span
                          className={`mt-2 font-mono-telemetry text-[10px] ${
                            active ? 'text-[#00F0FF] font-semibold' : 'text-[#94A3B8]'
                          }`}
                        >
                          {snap.date}
                        </span>
                        {snap.milestone && (
                          <span className="text-[10px] text-[#64748B] truncate max-w-[96px]">
                            {snap.milestone}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Scrubber + Play / Pause / Replay Controls */}
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setPlaying((p) => !p)}
                    aria-label={playing ? 'Pause timeline' : 'Play timeline'}
                    className="w-10 h-10 rounded-full bg-[#00F0FF] text-[#060913] flex items-center justify-center cursor-pointer shrink-0 shadow-[0_0_16px_rgba(0,240,255,0.4)]"
                  >
                    {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  </button>
                  <button
                    type="button"
                    onClick={handleReplay}
                    aria-label="Replay timeline from start"
                    className="px-3 py-2 rounded-full bg-white/[0.06] border border-white/15 text-xs font-mono-telemetry text-[#CBD5E1] hover:text-[#00F0FF] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Replay</span>
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={Math.max(0, snapshots.length - 1)}
                    value={sliderIdx}
                    onChange={(e) => {
                      setPlaying(false);
                      setSliderIdx(Number(e.target.value));
                    }}
                    aria-label="Historical date scrubber"
                    className="flex-1 min-w-[160px] accent-[#00F0FF]"
                  />
                </div>
              </div>

              {/* Historical Statistics Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-3.5">
                  <span className="font-mono-telemetry text-[10px] text-[#94A3B8]">Snapshot Date</span>
                  <p className="mt-1 font-display text-base sm:text-lg font-bold text-[#F8FAFC]">
                    {activeSnap?.date ?? '—'}
                  </p>
                </div>
                <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-3.5">
                  <span className="font-mono-telemetry text-[10px] text-[#94A3B8]">Total Reports</span>
                  <p className="mt-1 font-display text-xl font-bold text-[#00F0FF]">{stats.total}</p>
                </div>
                <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-3.5">
                  <span className="font-mono-telemetry text-[10px] text-[#94A3B8]">Resolved</span>
                  <p className="mt-1 font-display text-xl font-bold text-[#10B981]">
                    {stats.resolved}
                  </p>
                </div>
                <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-3.5">
                  <span className="font-mono-telemetry text-[10px] text-[#94A3B8]">Unresolved</span>
                  <p className="mt-1 font-display text-xl font-bold text-[#FF4D6D]">
                    {stats.unresolved}
                  </p>
                </div>
                <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-3.5 col-span-2 sm:col-span-1">
                  <span className="font-mono-telemetry text-[10px] text-[#94A3B8]">
                    Historical Health
                  </span>
                  <p className="mt-1 font-display text-xl font-bold text-[#8B5CF6]">
                    {stats.healthScore}/100
                  </p>
                </div>
              </div>

              {/* Map + Past vs Current Status Comparison + Before/After Slider */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 space-y-3">
                  <TimeMachineSpatialView
                    neighborhoods={PILOT_NEIGHBORHOODS}
                    selectedNeighborhoodSlug={selectedNeighborhood}
                    markers={historicalMarkers}
                    onSelectNeighborhood={setSelectedNeighborhood}
                  />

                  {/* Past vs Current Comparison List */}
                  <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-4 space-y-2.5 max-h-48 overflow-y-auto">
                    <div className="flex items-center justify-between text-[11px] font-mono-telemetry text-[#94A3B8]">
                      <span>Past vs. Current Report Status ({activeSnap?.date})</span>
                      <span>{historicalMarkers.length} records</span>
                    </div>
                    {historicalMarkers.slice(0, 5).map((m) => (
                      <div
                        key={m.id}
                        className="flex flex-wrap items-center justify-between gap-2 text-xs py-1.5 border-t border-white/[0.06]"
                      >
                        <span className="text-[#F8FAFC] truncate max-w-[240px]">
                          {m.title} <span className="text-[#64748B]">· {m.neighborhoodName}</span>
                        </span>
                        <span className="font-mono-telemetry text-[11px] text-[#94A3B8]">
                          Then:{' '}
                          <strong
                            className={
                              m.historicalStatus === 'resolved'
                                ? 'text-[#10B981]'
                                : 'text-[#F59E0B]'
                            }
                          >
                            {m.historicalStatus}
                          </strong>{' '}
                          → Now: <strong className="text-[#00F0FF]">{m.currentStatus}</strong>
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Before-and-After Comparison Slider */}
                <div className="lg:col-span-5 rounded-2xl bg-white/[0.03] border border-white/10 p-4 space-y-3 flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="font-mono-telemetry text-[11px] uppercase tracking-wider text-[#00F0FF]">
                      Before &amp; After Comparison
                    </span>
                    <span className="text-[10px] font-mono-telemetry text-[#94A3B8]">
                      {genuinePhotoReport ? 'Verified Media' : 'Demo Illustration'}
                    </span>
                  </div>

                  <div className="relative h-48 rounded-xl overflow-hidden border border-white/15 bg-[#060913] select-none">
                    <div className="absolute inset-0 bg-gradient-to-br from-[#062822] via-[#0A192F] to-[#060913] flex flex-col items-center justify-center p-4 text-center">
                      <CheckCircle2 className="w-8 h-8 text-[#10B981] mb-1.5" aria-hidden="true" />
                      <p className="font-display text-sm font-bold text-[#10B981]">
                        {genuinePhotoReport
                          ? `AFTER · ${genuinePhotoReport.title}`
                          : 'AFTER · Resolution State (Demo)'}
                      </p>
                      <p className="text-[11px] text-[#94A3B8] mt-1">
                        {genuinePhotoReport
                          ? 'Verified media attached in database.'
                          : 'Genuine photo pairs appear here when before/after images are uploaded.'}
                      </p>
                    </div>

                    <div
                      className="absolute inset-0 bg-gradient-to-br from-[#3B0A1A] via-[#1B0D1E] to-[#060913] flex flex-col items-center justify-center p-4 text-center"
                      style={{ clipPath: `inset(0 ${100 - compareSliderPct}% 0 0)` }}
                    >
                      <SlidersHorizontal
                        className="w-8 h-8 text-[#FF4D6D] mb-1.5"
                        aria-hidden="true"
                      />
                      <p className="font-display text-sm font-bold text-[#FF4D6D]">
                        BEFORE · Reported Condition
                      </p>
                      <p className="text-[11px] text-[#94A3B8] mt-1">
                        Initial citizen submission snapshot ({activeSnap?.date}).
                      </p>
                    </div>

                    <div
                      className="absolute inset-y-0 w-0.5 bg-[#00F0FF] shadow-[0_0_10px_#00F0FF]"
                      style={{ left: `${compareSliderPct}%` }}
                    />
                  </div>

                  <div className="flex items-center gap-2 text-[11px] font-mono-telemetry">
                    <span className="text-[#FF4D6D]">Before</span>
                    <input
                      type="range"
                      min={5}
                      max={95}
                      value={compareSliderPct}
                      onChange={(e) => setCompareSliderPct(Number(e.target.value))}
                      aria-label="Before and after comparison slider"
                      className="flex-1 accent-[#00F0FF]"
                    />
                    <span className="text-[#10B981]">After</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {mode === 'present' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-5">
                <span className="font-mono-telemetry text-[11px] text-[#00F0FF]">Current Layer</span>
                <h4 className="mt-1 font-display text-lg font-bold text-[#F8FAFC]">
                  Live City Explorer
                </h4>
                <p className="mt-2 text-xs text-[#94A3B8]">
                  Approved public reports, community confirmations, and Open-Meteo weather/AQI
                  telemetry are active in the sections above.
                </p>
              </div>
              <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-5">
                <span className="font-mono-telemetry text-[11px] text-[#10B981]">Pilot Scope</span>
                <h4 className="mt-1 font-display text-lg font-bold text-[#F8FAFC]">
                  5 Visakhapatnam Corridors
                </h4>
                <p className="mt-2 text-xs text-[#94A3B8]">
                  RK Beach, MVP Colony, Dwaraka Nagar, Gajuwaka, and Beach Road.
                </p>
              </div>
              <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-5">
                <span className="font-mono-telemetry text-[11px] text-[#8B5CF6]">Data Integrity</span>
                <h4 className="mt-1 font-display text-lg font-bold text-[#F8FAFC]">
                  Moderated Pipeline
                </h4>
                <p className="mt-2 text-xs text-[#94A3B8]">
                  Only moderator-verified reports enter public metrics and spatial heatmaps.
                </p>
              </div>
            </div>
          )}

          {mode === 'future' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-[#F59E0B]" aria-hidden="true" />
                  <h3 className="font-display text-xl font-bold text-[#F8FAFC]">
                    Deterministic What-If Scenario Simulator
                  </h3>
                </div>
                <DataSourceIndicator kind="simulated" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <label className="rounded-xl bg-white/[0.04] border border-white/10 p-3.5 text-xs space-y-2">
                  <span className="flex justify-between text-[#94A3B8]">
                    <span>Resolution Rate</span>
                    <strong className="text-[#00F0FF]">{simInput.resolutionRatePct}%</strong>
                  </span>
                  <input
                    type="range"
                    min={10}
                    max={100}
                    value={simInput.resolutionRatePct}
                    onChange={(e) =>
                      setSimInput((s) => ({ ...s, resolutionRatePct: Number(e.target.value) }))
                    }
                    className="w-full accent-[#00F0FF]"
                  />
                </label>

                <label className="rounded-xl bg-white/[0.04] border border-white/10 p-3.5 text-xs space-y-2">
                  <span className="flex justify-between text-[#94A3B8]">
                    <span>Avg Resolution Time</span>
                    <strong className="text-[#00F0FF]">{simInput.avgResolutionHours}h</strong>
                  </span>
                  <input
                    type="range"
                    min={6}
                    max={168}
                    value={simInput.avgResolutionHours}
                    onChange={(e) =>
                      setSimInput((s) => ({ ...s, avgResolutionHours: Number(e.target.value) }))
                    }
                    className="w-full accent-[#00F0FF]"
                  />
                </label>

                <label className="rounded-xl bg-white/[0.04] border border-white/10 p-3.5 text-xs space-y-2">
                  <span className="flex justify-between text-[#94A3B8]">
                    <span>Participation Factor</span>
                    <strong className="text-[#00F0FF]">{simInput.participationMultiplier}x</strong>
                  </span>
                  <input
                    type="range"
                    min={0.5}
                    max={2.5}
                    step={0.1}
                    value={simInput.participationMultiplier}
                    onChange={(e) =>
                      setSimInput((s) => ({ ...s, participationMultiplier: Number(e.target.value) }))
                    }
                    className="w-full accent-[#00F0FF]"
                  />
                </label>

                <label className="rounded-xl bg-white/[0.04] border border-white/10 p-3.5 text-xs space-y-2">
                  <span className="flex justify-between text-[#94A3B8]">
                    <span>New Reports / Week</span>
                    <strong className="text-[#00F0FF]">{simInput.newReportsPerWeek}</strong>
                  </span>
                  <input
                    type="range"
                    min={5}
                    max={120}
                    value={simInput.newReportsPerWeek}
                    onChange={(e) =>
                      setSimInput((s) => ({ ...s, newReportsPerWeek: Number(e.target.value) }))
                    }
                    className="w-full accent-[#00F0FF]"
                  />
                </label>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <PulseButton variant="primary" size="sm" onClick={handleSimulate} disabled={simLoading}>
                  {simLoading ? 'Simulating...' : 'Run Simulation'}
                </PulseButton>
                <PulseButton variant="ghost" size="sm" onClick={handleResetSim}>
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Reset</span>
                </PulseButton>
                {onOpenSimulator && (
                  <PulseButton variant="secondary" size="sm" onClick={onOpenSimulator}>
                    <Sliders className="w-3.5 h-3.5 text-[#00F0FF]" aria-hidden="true" />
                    <span>Open Full What-If Lab</span>
                  </PulseButton>
                )}
              </div>

              {simResult && (
                <div className="rounded-2xl bg-[#F59E0B]/10 border border-[#F59E0B]/30 p-5 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center">
                    <div>
                      <span className="block text-[11px] font-mono-telemetry text-[#94A3B8]">
                        Simulated Health Score
                      </span>
                      <span className="font-display text-2xl font-bold text-[#00F0FF]">
                        {simResult.outcomes.simulatedHealthScore} / 100
                      </span>
                    </div>
                    <div>
                      <span className="block text-[11px] font-mono-telemetry text-[#94A3B8]">
                        Projected Resolved / Wk
                      </span>
                      <span className="font-display text-2xl font-bold text-[#10B981]">
                        {simResult.outcomes.projectedWeeklyResolved}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[11px] font-mono-telemetry text-[#94A3B8]">
                        Weekly Backlog Delta
                      </span>
                      <span className="font-display text-2xl font-bold text-[#F8FAFC]">
                        {simResult.outcomes.projectedBacklogDelta >= 0
                          ? `+${simResult.outcomes.projectedBacklogDelta}`
                          : simResult.outcomes.projectedBacklogDelta}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-[#F59E0B]">{simResult.disclaimer}</p>
                </div>
              )}
            </div>
          )}
        </GlassCard>
      </div>
    </section>
  );
}
