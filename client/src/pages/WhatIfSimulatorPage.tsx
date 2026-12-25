import { Suspense, lazy, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Box,
  GitCompare,
  Play,
  RotateCcw,
  ShieldCheck,
  Sliders,
  Sparkles,
} from 'lucide-react';
import { GlassCard } from '../components/common/GlassCard';
import { PulseButton } from '../components/common/PulseButton';
import { DataSourceIndicator } from '../components/intelligence/DataSourceIndicator';
import { WhatIfSplitCanvas } from '../components/simulator/WhatIfSplitCanvas';
import { useNeighborhoods } from '../hooks/useNeighborhoods';
import { useReports } from '../hooks/useReports';
import type { IssueCategory } from '../types/pulse';
import { DEMO_CIVIC_MARKERS, ISSUE_CATEGORY_META } from '../utils/geoDemoData';
import {
  PRESET_SCENARIOS,
  runDeterministicWhatIf,
  type ScenarioConfig,
  type ScenarioOutcome,
} from '../utils/whatIfEngine';

const CityScene = lazy(() =>
  import('../components/city3d/CityScene').then((m) => ({ default: m.CityScene }))
);

interface WhatIfSimulatorPageProps {
  onExit: () => void;
}

const DEFAULT_CONFIG: ScenarioConfig = {
  id: 'custom',
  label: 'Custom Scenario',
  neighborhoodId: 'all',
  categories: ['road'],
  coveragePct: 100,
  responseHours: 24,
  participationFactor: 1.2,
};

export function WhatIfSimulatorPage({ onExit }: WhatIfSimulatorPageProps) {
  const { neighborhoods } = useNeighborhoods();
  const { reports, isDemoFallback } = useReports();

  const sourceReports = useMemo(
    () => (reports.length > 0 ? reports : DEMO_CIVIC_MARKERS),
    [reports]
  );
  const usingDemoData = isDemoFallback || reports.length === 0;

  const neighborhoodNamesById = useMemo(() => {
    const map: Record<string, string> = {};
    neighborhoods.forEach((n) => {
      map[n.id] = n.name;
    });
    return map;
  }, [neighborhoods]);

  const [config, setConfig] = useState<ScenarioConfig>(DEFAULT_CONFIG);
  const [outcome, setOutcome] = useState<ScenarioOutcome>(() =>
    runDeterministicWhatIf(sourceReports, DEFAULT_CONFIG, usingDemoData, neighborhoodNamesById)
  );
  const [compareBaseline, setCompareBaseline] = useState<ScenarioOutcome | null>(null);
  const [activating, setActivating] = useState(false);
  const [show3dView, setShow3dView] = useState(false);

  const affectedSet = useMemo(
    () => new Set(outcome.affectedReportIds),
    [outcome.affectedReportIds]
  );

  const triggerActivation = (nextConfig: ScenarioConfig) => {
    setActivating(true);
    const result = runDeterministicWhatIf(
      sourceReports,
      nextConfig,
      usingDemoData,
      neighborhoodNamesById
    );
    setOutcome(result);
    window.setTimeout(() => setActivating(false), 950);
  };

  const handleApplyPreset = (preset: (typeof PRESET_SCENARIOS)[number]) => {
    const next: ScenarioConfig = {
      id: preset.id,
      label: preset.title,
      ...preset.config,
    };
    setConfig(next);
    triggerActivation(next);
  };

  const handleToggleCategory = (cat: IssueCategory) => {
    setConfig((prev) => {
      const exists = prev.categories.includes(cat);
      const nextCats = exists
        ? prev.categories.filter((c) => c !== cat)
        : [...prev.categories, cat];
      return { ...prev, id: 'custom', label: 'Custom Scenario', categories: nextCats };
    });
  };

  const handleReset = () => {
    setConfig(DEFAULT_CONFIG);
    setCompareBaseline(null);
    triggerActivation(DEFAULT_CONFIG);
  };

  const maxCatVal = Math.max(
    1,
    ...outcome.categoryBreakdown.map((c) => Math.max(c.beforeUnresolved, c.afterUnresolved))
  );

  return (
    <div className="min-h-screen bg-[#040711] text-[#F8FAFC] px-4 sm:px-6 py-6 sm:py-10">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Top Bar */}
        <header className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/[0.06] border border-white/15 text-xs font-medium text-[#F8FAFC] hover:border-[#00F0FF]/45 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#00F0FF]" aria-hidden="true" />
              <span>Back to PULSE</span>
            </button>
            <div>
              <p className="font-mono-telemetry text-[10px] uppercase tracking-[0.22em] text-[#00F0FF]">
                URBAN PLANNING LABORATORY
              </p>
              <h1 className="font-display text-xl sm:text-2xl font-bold text-[#F8FAFC]">
                What If City Simulator
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <DataSourceIndicator
              kind="simulated"
              customLabel={
                usingDemoData
                  ? 'Hypothetical Sim (Demo Baseline)'
                  : 'Hypothetical Sim (Live Report Baseline)'
              }
            />
            <button
              type="button"
              onClick={() => setShow3dView((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border text-xs font-medium cursor-pointer transition-colors ${
                show3dView
                  ? 'bg-[#8B5CF6]/25 border-[#8B5CF6]/50 text-[#C4B5FD]'
                  : 'bg-white/[0.05] border-white/15 text-[#CBD5E1] hover:border-[#00F0FF]/45'
              }`}
            >
              <Box className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{show3dView ? 'Split-Screen Comparison' : '3D Scenario Overlay'}</span>
            </button>
          </div>
        </header>

        {/* Preset Scenario Pills */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {PRESET_SCENARIOS.map((preset) => {
            const active = config.id === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleApplyPreset(preset)}
                className={`text-left rounded-2xl p-3.5 border transition-all cursor-pointer ${
                  active
                    ? 'bg-[#00F0FF]/15 border-[#00F0FF]/50 shadow-[0_0_20px_rgba(0,240,255,0.2)]'
                    : 'bg-white/[0.03] border-white/10 hover:border-white/25'
                }`}
              >
                <p className="font-display text-xs sm:text-sm font-semibold text-[#F8FAFC]">
                  {preset.title}
                </p>
                <p className="mt-1 text-[11px] text-[#94A3B8]">{preset.subtitle}</p>
              </button>
            );
          })}
        </div>

        {/* Main Laboratory Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Controls */}
          <GlassCard interactive={false} className="lg:col-span-4 p-5 sm:p-6 space-y-5">
            <div className="flex items-center gap-2 text-sm font-display font-bold text-[#F8FAFC]">
              <Sliders className="w-4 h-4 text-[#00F0FF]" aria-hidden="true" />
              <span>Scenario Controls</span>
            </div>

            {/* Neighborhood Selector */}
            <div className="space-y-2">
              <label
                htmlFor="sim-neighborhood"
                className="block font-mono-telemetry text-[11px] uppercase tracking-wider text-[#94A3B8]"
              >
                Neighborhood Scope
              </label>
              <select
                id="sim-neighborhood"
                value={config.neighborhoodId}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    id: 'custom',
                    label: 'Custom Scenario',
                    neighborhoodId: e.target.value,
                  }))
                }
                className="w-full rounded-xl bg-[#060913] border border-white/15 px-3 py-2 text-xs sm:text-sm text-[#F8FAFC] focus:outline-none focus:border-[#00F0FF]"
              >
                <option value="all">All Visakhapatnam Pilot Corridors</option>
                {neighborhoods.map((n) => (
                  <option key={n.id} value={n.id}>
                    {n.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Multi-Category Selector */}
            <div className="space-y-2">
              <span className="block font-mono-telemetry text-[11px] uppercase tracking-wider text-[#94A3B8]">
                Issue Categories ({config.categories.length === 0 ? 'All' : config.categories.length})
              </span>
              <div className="flex flex-wrap gap-1.5">
                {(Object.keys(ISSUE_CATEGORY_META) as IssueCategory[]).map((cat) => {
                  const active = config.categories.includes(cat);
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => handleToggleCategory(cat)}
                      className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#8B5CF6]/25 border-[#8B5CF6]/55 text-[#F8FAFC]'
                          : 'bg-white/[0.03] border-white/10 text-[#94A3B8] hover:text-[#F8FAFC]'
                      }`}
                    >
                      {ISSUE_CATEGORY_META[cat].shortLabel}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Sliders */}
            <div className="space-y-3">
              <label className="block text-xs space-y-1.5">
                <span className="flex justify-between text-[#94A3B8]">
                  <span>Target Resolution Coverage</span>
                  <strong className="text-[#00F0FF]">{config.coveragePct}%</strong>
                </span>
                <input
                  type="range"
                  min={10}
                  max={100}
                  step={5}
                  value={config.coveragePct}
                  onChange={(e) =>
                    setConfig((p) => ({ ...p, coveragePct: Number(e.target.value) }))
                  }
                  className="w-full accent-[#00F0FF]"
                />
              </label>

              <label className="block text-xs space-y-1.5">
                <span className="flex justify-between text-[#94A3B8]">
                  <span>Response Speed Target</span>
                  <strong className="text-[#10B981]">{config.responseHours}h</strong>
                </span>
                <input
                  type="range"
                  min={6}
                  max={168}
                  step={6}
                  value={config.responseHours}
                  onChange={(e) =>
                    setConfig((p) => ({ ...p, responseHours: Number(e.target.value) }))
                  }
                  className="w-full accent-[#10B981]"
                />
              </label>

              <label className="block text-xs space-y-1.5">
                <span className="flex justify-between text-[#94A3B8]">
                  <span>Participation Multiplier</span>
                  <strong className="text-[#8B5CF6]">{config.participationFactor}x</strong>
                </span>
                <input
                  type="range"
                  min={0.5}
                  max={2.5}
                  step={0.1}
                  value={config.participationFactor}
                  onChange={(e) =>
                    setConfig((p) => ({ ...p, participationFactor: Number(e.target.value) }))
                  }
                  className="w-full accent-[#8B5CF6]"
                />
              </label>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-2.5 pt-2">
              <PulseButton
                variant="primary"
                size="sm"
                onClick={() => triggerActivation(config)}
              >
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Run Simulation</span>
              </PulseButton>

              <PulseButton
                variant="secondary"
                size="sm"
                onClick={() => setCompareBaseline(outcome)}
              >
                <GitCompare className="w-3.5 h-3.5 text-[#8B5CF6]" aria-hidden="true" />
                <span>Pin to Compare</span>
              </PulseButton>

              <PulseButton variant="ghost" size="sm" onClick={handleReset}>
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reset</span>
              </PulseButton>
            </div>
          </GlassCard>

          {/* Right Split-Screen Map & Outcomes */}
          <div className="lg:col-span-8 space-y-5">
            {/* Key Projected Outcomes */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
              <GlassCard interactive={false} className="p-4">
                <span className="text-[11px] font-mono-telemetry text-[#94A3B8]">
                  Unresolved Reduction
                </span>
                <p className="mt-1 font-display text-2xl font-bold text-[#10B981]">
                  -{outcome.estimatedResolved}{' '}
                  <span className="text-sm font-mono-telemetry">
                    ({outcome.unresolvedReductionPct}%)
                  </span>
                </p>
              </GlassCard>

              <GlassCard interactive={false} className="p-4">
                <span className="text-[11px] font-mono-telemetry text-[#94A3B8]">
                  Health Index Delta
                </span>
                <p className="mt-1 font-display text-2xl font-bold text-[#00F0FF]">
                  {outcome.healthImprovement >= 0
                    ? `+${outcome.healthImprovement}`
                    : outcome.healthImprovement}{' '}
                  <span className="text-sm font-mono-telemetry">pts</span>
                </p>
              </GlassCard>

              <GlassCard interactive={false} className="p-4">
                <span className="text-[11px] font-mono-telemetry text-[#94A3B8]">
                  Projected Health
                </span>
                <p className="mt-1 font-display text-2xl font-bold text-[#8B5CF6]">
                  {outcome.projectedHealthIndex}
                  <span className="text-xs text-[#94A3B8]"> / 100</span>
                </p>
              </GlassCard>

              <GlassCard interactive={false} className="p-4">
                <span className="text-[11px] font-mono-telemetry text-[#94A3B8]">
                  Affected Zones
                </span>
                <p className="mt-1 font-display text-2xl font-bold text-[#F8FAFC]">
                  {outcome.affectedNeighborhoodNames.length}
                </p>
              </GlassCard>
            </div>

            {/* Split-Screen Map or 3D City Overlay */}
            <GlassCard interactive={false} className="p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono-telemetry text-xs text-[#00F0FF] inline-flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  Hypothetical Visual Comparison ({outcome.config.label})
                </span>
                <span className="text-[11px] font-mono-telemetry text-[#94A3B8]">
                  {outcome.baselineUnresolved} open → {outcome.projectedUnresolved} projected
                </span>
              </div>

              {show3dView ? (
                <Suspense
                  fallback={
                    <div className="h-[440px] rounded-2xl bg-[#040711] flex items-center justify-center text-xs font-mono-telemetry text-[#00F0FF]">
                      Loading 3D Scenario View...
                    </div>
                  }
                >
                  <CityScene
                    neighborhoods={neighborhoods}
                    selectedNeighborhood={
                      neighborhoods.find((n) => n.id === config.neighborhoodId) ?? null
                    }
                    markers={sourceReports.map((r) =>
                      affectedSet.has(r.id) ? { ...r, status: 'resolved' } : r
                    )}
                    onSelectNeighborhood={(id) =>
                      setConfig((p) => ({ ...p, neighborhoodId: id }))
                    }
                    onSelectMarker={() => {}}
                  />
                </Suspense>
              ) : (
                <WhatIfSplitCanvas
                  neighborhoods={neighborhoods}
                  reports={sourceReports}
                  selectedNeighborhoodId={config.neighborhoodId}
                  affectedIds={affectedSet}
                  activating={activating}
                />
              )}
            </GlassCard>

            {/* Compare Scenarios Panel (if pinned) */}
            {compareBaseline && (
              <GlassCard interactive={false} className="p-5 border-[#8B5CF6]/40 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-display text-sm font-bold text-[#C4B5FD] inline-flex items-center gap-2">
                    <GitCompare className="w-4 h-4" aria-hidden="true" />
                    Scenario Comparison: Pinned A vs. Current B
                  </span>
                  <button
                    type="button"
                    onClick={() => setCompareBaseline(null)}
                    className="text-xs font-mono-telemetry text-[#94A3B8] hover:text-[#F8FAFC] cursor-pointer"
                  >
                    Clear Pin
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="rounded-xl bg-white/[0.04] p-3">
                    <p className="font-mono-telemetry text-[#94A3B8]">
                      Scenario A: {compareBaseline.config.label}
                    </p>
                    <p className="mt-1 text-[#F8FAFC]">
                      Resolved: <strong>{compareBaseline.estimatedResolved}</strong> · Health:{' '}
                      <strong>{compareBaseline.projectedHealthIndex}/100</strong>
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#00F0FF]/10 border border-[#00F0FF]/30 p-3">
                    <p className="font-mono-telemetry text-[#00F0FF]">
                      Scenario B: {outcome.config.label}
                    </p>
                    <p className="mt-1 text-[#F8FAFC]">
                      Resolved: <strong>{outcome.estimatedResolved}</strong> · Health:{' '}
                      <strong>{outcome.projectedHealthIndex}/100</strong>
                    </p>
                  </div>
                </div>
              </GlassCard>
            )}
          </div>
        </div>

        {/* Dynamic Impact Chart + Methodology & Limitations */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <GlassCard interactive={false} className="lg:col-span-6 p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-[#F8FAFC]">
              Category Impact Breakdown (Before vs. Hypothetical)
            </h2>
            <div className="space-y-3">
              {outcome.categoryBreakdown.map((row) => (
                <div key={row.category} className="space-y-1">
                  <div className="flex justify-between text-xs font-mono-telemetry">
                    <span className="text-[#CBD5E1]">
                      {ISSUE_CATEGORY_META[row.category].label}
                    </span>
                    <span className="text-[#94A3B8]">
                      {row.beforeUnresolved} →{' '}
                      <strong className="text-[#10B981]">{row.afterUnresolved}</strong>
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-white/10 overflow-hidden flex">
                    <div
                      className="h-full bg-[#10B981]"
                      style={{ width: `${(row.afterUnresolved / maxCatVal) * 100}%` }}
                    />
                    <div
                      className="h-full bg-[#FF4D6D]/55"
                      style={{
                        width: `${((row.beforeUnresolved - row.afterUnresolved) / maxCatVal) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>

          <GlassCard interactive={false} className="lg:col-span-6 p-6 space-y-4">
            <div className="space-y-2">
              <h2 className="font-display text-base font-bold text-[#00F0FF] flex items-center gap-2">
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                Assumptions &amp; Calculation Methodology
              </h2>
              <ul className="list-disc pl-5 space-y-1 text-xs text-[#CBD5E1]">
                {outcome.assumptions.map((a) => (
                  <li key={a}>{a}</li>
                ))}
              </ul>
            </div>

            <div className="space-y-2 pt-3 border-t border-white/10">
              <h3 className="font-display text-base font-bold text-[#F59E0B] flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" aria-hidden="true" />
                Uncertainty &amp; Limitations
              </h3>
              <ul className="list-disc pl-5 space-y-1 text-xs text-[#94A3B8]">
                {outcome.limitations.map((l) => (
                  <li key={l}>{l}</li>
                ))}
              </ul>
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
