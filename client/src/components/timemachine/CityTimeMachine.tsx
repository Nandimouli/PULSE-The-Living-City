import { useEffect, useState } from 'react';
import { Clock, Pause, Play, RotateCcw, Sliders } from 'lucide-react';
import {
  fetchTimeMachineSnapshots,
  runScenarioSimulation,
} from '../../services/intelligenceService';
import { GlassCard } from '../common/GlassCard';
import { PulseButton } from '../common/PulseButton';
import { SectionHeading } from '../common/SectionHeading';
import { DataSourceIndicator } from '../intelligence/DataSourceIndicator';

type Mode = 'past' | 'present' | 'future';

const DEFAULT_SIM = {
  resolutionRatePct: 75,
  avgResolutionHours: 36,
  participationMultiplier: 1.2,
  newReportsPerWeek: 24,
};

export function CityTimeMachine() {
  const [mode, setMode] = useState<Mode>('present');
  const [snapshots, setSnapshots] = useState<
    { date: string; total_reports: number; resolved_reports: number }[]
  >([]);
  const [dbConnected, setDbConnected] = useState(false);
  const [sliderIdx, setSliderIdx] = useState(0);
  const [playing, setPlaying] = useState(false);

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
        setSnapshots(res.snapshots);
        if (res.snapshots.length > 0) setSliderIdx(res.snapshots.length - 1);
      })
      .catch(() => {
        setDbConnected(false);
        setSnapshots([]);
      });
  }, []);

  useEffect(() => {
    if (!playing || snapshots.length <= 1) return;
    const timer = window.setInterval(() => {
      setSliderIdx((idx) => (idx + 1 >= snapshots.length ? 0 : idx + 1));
    }, 1100);
    return () => window.clearInterval(timer);
  }, [playing, snapshots.length]);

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

  const activeSnap = snapshots[sliderIdx];

  return (
    <section id="time-machine" className="relative py-20 sm:py-28 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <SectionHeading
          eyebrow="City Time Machine"
          badge="Past · Present · Future"
          title="Explore Urban Evolution &amp; What-If Scenarios"
          description="Inspect real historical database snapshots, view current city status, or adjust deterministic parameters in Future Mode (clearly labeled as simulation, not prediction)."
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
                  { id: 'past', label: 'Past (Historical)' },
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
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-xl font-bold text-[#F8FAFC]">
                  Historical Database Snapshots
                </h3>
                <DataSourceIndicator kind={dbConnected && snapshots.length > 0 ? 'historical' : 'unavailable'} />
              </div>

              {!dbConnected || snapshots.length === 0 ? (
                <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-6 text-xs text-[#94A3B8]">
                  No historical PostgreSQL snapshots exist yet. As approved civic reports accumulate,
                  daily snapshots appear on this interactive scrubber.
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setPlaying((p) => !p)}
                      aria-label={playing ? 'Pause timeline' : 'Play timeline'}
                      className="w-10 h-10 rounded-full bg-[#00F0FF] text-[#060913] flex items-center justify-center cursor-pointer shrink-0"
                    >
                      {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    </button>
                    <input
                      type="range"
                      min={0}
                      max={Math.max(0, snapshots.length - 1)}
                      value={sliderIdx}
                      onChange={(e) => setSliderIdx(Number(e.target.value))}
                      aria-label="Historical date slider"
                      className="flex-1 accent-[#00F0FF]"
                    />
                  </div>

                  {activeSnap && (
                    <div className="grid grid-cols-3 gap-3 rounded-2xl bg-white/[0.04] border border-white/10 p-4 text-center">
                      <div>
                        <span className="block font-mono-telemetry text-[11px] text-[#94A3B8]">Date</span>
                        <span className="font-display text-lg font-bold text-[#F8FAFC]">{activeSnap.date}</span>
                      </div>
                      <div>
                        <span className="block font-mono-telemetry text-[11px] text-[#94A3B8]">Approved</span>
                        <span className="font-display text-lg font-bold text-[#00F0FF]">{activeSnap.total_reports}</span>
                      </div>
                      <div>
                        <span className="block font-mono-telemetry text-[11px] text-[#94A3B8]">Resolved</span>
                        <span className="font-display text-lg font-bold text-[#10B981]">{activeSnap.resolved_reports}</span>
                      </div>
                    </div>
                  )}
                </div>
              )}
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
