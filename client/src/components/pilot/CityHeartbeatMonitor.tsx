import { useMemo, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import {
  Activity,
  AlertTriangle,
  CloudSun,
  Eye,
  HeartPulse,
  MapPin,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Users,
  WifiOff,
} from 'lucide-react';
import { useRealtime } from '../../context/RealtimeContext';
import { useCityIntelligence } from '../../hooks/useCityIntelligence';
import { useRealtimeReports } from '../../hooks/useRealtimeReports';
import { useReports } from '../../hooks/useReports';
import { PILOT_NEIGHBORHOODS } from '../../utils/geoDemoData';
import { GlassCard } from '../common/GlassCard';
import { SectionHeading } from '../common/SectionHeading';
import { AnimatedCounter } from '../heartbeat/AnimatedCounter';
import { EcgWaveform } from '../heartbeat/EcgWaveform';
import { CityHealthGauge } from '../intelligence/CityHealthGauge';
import { DataSourceIndicator } from '../intelligence/DataSourceIndicator';
import { TrendChart } from '../intelligence/TrendChart';

const DEMO_TREND_SERIES = [
  { day: 'Day 1', submitted: 4, resolved: 2 },
  { day: 'Day 3', submitted: 6, resolved: 4 },
  { day: 'Day 5', submitted: 5, resolved: 5 },
  { day: 'Day 7', submitted: 8, resolved: 6 },
  { day: 'Day 9', submitted: 7, resolved: 5 },
  { day: 'Day 11', submitted: 9, resolved: 7 },
  { day: 'Day 14', submitted: 6, resolved: 6 },
];

export function CityHeartbeatMonitor() {
  const shouldReduceMotion = Boolean(useReducedMotion());
  const { status: realtimeStatus } = useRealtime();
  const {
    overview,
    trends,
    neighborhoods: nbIntel,
    loading,
    error,
    reload,
  } = useCityIntelligence(30, 14);
  const { reports, reload: reloadReports } = useReports();
  const [showDemoBaseline, setShowDemoBaseline] = useState(false);

  useRealtimeReports(() => {
    reload();
    reloadReports();
  });

  const dbConnected = Boolean(overview?.databaseConnected);
  const demoActive = !dbConnected && showDemoBaseline;

  const activeCount = dbConnected
    ? overview?.stats.activeReports ?? 0
    : demoActive
      ? 18
      : 0;
  const resolvedCount = dbConnected
    ? overview?.stats.resolvedReports ?? 0
    : demoActive
      ? 27
      : 0;
  const underReviewCount = dbConnected
    ? reports.filter((r) => r.status === 'pending' || r.status === 'in_progress').length
    : demoActive
      ? 7
      : 0;
  const participants = dbConnected
    ? overview?.stats.totalParticipants ?? 0
    : demoActive
      ? 42
      : 0;

  const weather = overview?.weather;
  const airQuality = overview?.airQuality;

  // Documented BPM & Waveform formula:
  // BPM = min(120, round(60 + 1.4 * Active + 0.6 * Resolved))
  const pulseBpm = Math.min(120, Math.round(60 + activeCount * 1.4 + resolvedCount * 0.6));
  const amplitudeFactor = Math.min(1.5, Math.max(0.65, 0.75 + (activeCount + underReviewCount) * 0.025));

  const condition = useMemo(() => {
    if (!dbConnected && !demoActive) {
      return {
        label: 'Awaiting Live Telemetry',
        color: '#94A3B8',
        badgeClass: 'bg-white/10 text-[#94A3B8] border-white/20',
      };
    }
    if (pulseBpm >= 96) {
      return {
        label: 'High Civic Load',
        color: '#FF4D6D',
        badgeClass: 'bg-[#FF4D6D]/15 text-[#FF4D6D] border-[#FF4D6D]/35',
      };
    }
    if (pulseBpm >= 78) {
      return {
        label: 'Elevated Activity',
        color: '#F59E0B',
        badgeClass: 'bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/35',
      };
    }
    return {
      label: 'Healthy Steady Pulse',
      color: '#10B981',
      badgeClass: 'bg-[#10B981]/15 text-[#10B981] border-[#10B981]/35',
    };
  }, [dbConnected, demoActive, pulseBpm]);

  const neighborhoodRows = useMemo(() => {
    if (dbConnected && nbIntel?.neighborhoods && nbIntel.neighborhoods.length > 0) {
      return nbIntel.neighborhoods.map((n) => {
        const nBpm = Math.min(120, Math.round(60 + n.active_reports * 2.2 + n.resolved_reports * 0.8));
        const color = nBpm >= 96 ? '#FF4D6D' : nBpm >= 78 ? '#F59E0B' : '#10B981';
        return {
          id: n.id,
          name: n.name,
          bpm: nBpm,
          active: n.active_reports,
          resolved: n.resolved_reports,
          color,
          isDemo: false,
        };
      });
    }

    return PILOT_NEIGHBORHOODS.map((n, idx) => {
      const demoActiveNb = demoActive ? [4, 5, 3, 4, 2][idx % 5] : 0;
      const demoResolvedNb = demoActive ? [6, 5, 4, 7, 5][idx % 5] : 0;
      const nBpm = Math.min(120, Math.round(60 + demoActiveNb * 2.2 + demoResolvedNb * 0.8));
      const color = !demoActive
        ? '#64748B'
        : nBpm >= 96
          ? '#FF4D6D'
          : nBpm >= 78
            ? '#F59E0B'
            : '#10B981';
      return {
        id: n.id,
        name: n.name,
        bpm: nBpm,
        active: demoActiveNb,
        resolved: demoResolvedNb,
        color,
        isDemo: demoActive,
      };
    });
  }, [dbConnected, nbIntel, demoActive]);

  const trendSeries = useMemo(() => {
    if (dbConnected && trends?.series && trends.series.length > 0) {
      return trends.series;
    }
    return demoActive ? DEMO_TREND_SERIES : [];
  }, [dbConnected, trends, demoActive]);

  return (
    <section id="heartbeat" className="relative py-16 sm:py-24 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <SectionHeading
          eyebrow="City Vital-Sign Monitor"
          badge="ECG Civic Telemetry"
          title="Live City Heartbeat Monitor"
          description="Real-time Visakhapatnam vital signs combining ECG-style civic activity waveforms, neighborhood pulse comparisons, and live Open-Meteo environmental telemetry."
        />

        {/* Error State Banner */}
        {error && (
          <div className="rounded-2xl bg-[#FF4D6D]/10 border border-[#FF4D6D]/35 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-[#FECDD3]">
            <span className="inline-flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-[#FF4D6D] shrink-0" aria-hidden="true" />
              <span>Telemetry sync error: {error}</span>
            </span>
            <button
              type="button"
              onClick={() => reload()}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FF4D6D]/20 border border-[#FF4D6D]/40 text-[#F8FAFC] hover:bg-[#FF4D6D]/30 cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" aria-hidden="true" />
              <span>Retry</span>
            </button>
          </div>
        )}

        {/* Disconnected / Demo Baseline Banner */}
        {!loading && !dbConnected && (
          <div className="rounded-2xl bg-white/[0.03] border border-white/10 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2.5 text-[#94A3B8]">
              <WifiOff className="w-4 h-4 text-[#F59E0B] shrink-0" aria-hidden="true" />
              <span>
                {demoActive
                  ? 'Viewing clearly labelled DEMO BASELINE civic counts (Weather & AQI remain live from Open-Meteo).'
                  : 'PostgreSQL civic database is currently offline or empty. Weather & AQI are live; civic counts show 0.'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setShowDemoBaseline((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border text-xs font-medium transition-colors cursor-pointer ${
                demoActive
                  ? 'bg-[#F59E0B]/15 border-[#F59E0B]/40 text-[#F59E0B]'
                  : 'bg-[#00F0FF]/10 border-[#00F0FF]/35 text-[#00F0FF] hover:bg-[#00F0FF]/20'
              }`}
            >
              <Eye className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{demoActive ? 'Exit Demo Baseline' : 'Preview Demo Baseline'}</span>
            </button>
          </div>
        )}

        {/* Main Central Heartbeat Monitor Card */}
        <GlassCard interactive={false} className="p-5 sm:p-8 space-y-6">
          {loading && !overview ? (
            <div className="space-y-4">
              <div className="h-16 rounded-2xl bg-white/[0.04] animate-pulse" />
              <div className="h-40 rounded-2xl bg-white/[0.04] animate-pulse" />
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="h-20 rounded-2xl bg-white/[0.04] animate-pulse" />
                ))}
              </div>
            </div>
          ) : (
            <>
              {/* Top Vital Header */}
              <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-white/10">
                <div className="flex items-center gap-4">
                  <div
                    className="w-14 h-14 rounded-2xl flex items-center justify-center border"
                    style={{
                      backgroundColor: `${condition.color}18`,
                      borderColor: `${condition.color}55`,
                    }}
                  >
                    <HeartPulse
                      className={`w-7 h-7 ${shouldReduceMotion ? '' : 'animate-pulse'}`}
                      style={{ color: condition.color }}
                      aria-hidden="true"
                    />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-full border text-[11px] font-mono-telemetry uppercase tracking-wider ${condition.badgeClass}`}
                      >
                        {condition.label}
                      </span>
                      {demoActive && (
                        <span className="px-2 py-0.5 rounded-full bg-[#F59E0B]/15 border border-[#F59E0B]/35 text-[10px] font-mono-telemetry text-[#F59E0B]">
                          DEMO BASELINE
                        </span>
                      )}
                    </div>
                    <div className="flex items-baseline gap-2.5 mt-1">
                      <span className="font-display text-4xl sm:text-5xl font-bold text-[#F8FAFC]">
                        <AnimatedCounter value={pulseBpm} />
                      </span>
                      <span className="font-mono-telemetry text-xs text-[#94A3B8]">
                        PULSE INDEX / BPM
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-3 py-1 rounded-full bg-white/[0.04] border border-white/10 font-mono-telemetry text-[11px] text-[#94A3B8]">
                    Realtime:{' '}
                    <span
                      className={
                        realtimeStatus === 'live'
                          ? 'text-[#10B981]'
                          : realtimeStatus === 'reconnecting'
                            ? 'text-[#F59E0B]'
                            : 'text-[#94A3B8]'
                      }
                    >
                      {realtimeStatus.toUpperCase()}
                    </span>
                  </span>
                  <DataSourceIndicator
                    kind={dbConnected ? 'live' : demoActive ? 'simulated' : weather?.available ? 'live' : 'unavailable'}
                    customLabel={
                      dbConnected
                        ? 'Live DB + Weather'
                        : demoActive
                          ? 'Demo Civic + Live Weather'
                          : weather?.available
                            ? 'Live Weather · DB Offline'
                            : 'Offline'
                    }
                  />
                  <button
                    type="button"
                    onClick={() => reload()}
                    aria-label="Refresh Heartbeat Telemetry"
                    className="p-2 rounded-full bg-white/[0.05] border border-white/10 text-[#94A3B8] hover:text-[#00F0FF] hover:border-[#00F0FF]/40 transition-colors cursor-pointer"
                  >
                    <RefreshCw className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Central ECG Waveform */}
              <EcgWaveform
                bpm={pulseBpm}
                amplitudeFactor={amplitudeFactor}
                conditionColor={condition.color}
                reducedMotion={shouldReduceMotion}
              />

              {/* 6 Vital Sign KPI Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
                <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4">
                  <span className="text-[11px] text-[#94A3B8]">Active Reports</span>
                  <p className="mt-1 font-display text-2xl font-bold text-[#FF4D6D]">
                    <AnimatedCounter value={activeCount} />
                  </p>
                </div>

                <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4">
                  <span className="text-[11px] text-[#94A3B8]">Resolved Issues</span>
                  <p className="mt-1 font-display text-2xl font-bold text-[#10B981]">
                    <AnimatedCounter value={resolvedCount} />
                  </p>
                </div>

                <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4">
                  <span className="text-[11px] text-[#94A3B8]">Under Review</span>
                  <p className="mt-1 font-display text-2xl font-bold text-[#F59E0B]">
                    <AnimatedCounter value={underReviewCount} />
                  </p>
                </div>

                <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4">
                  <span className="text-[11px] text-[#94A3B8] inline-flex items-center gap-1">
                    <Users className="w-3 h-3 text-[#8B5CF6]" aria-hidden="true" />
                    Participation
                  </span>
                  <p className="mt-1 font-display text-2xl font-bold text-[#8B5CF6]">
                    <AnimatedCounter value={participants} />
                  </p>
                </div>

                <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4">
                  <span className="text-[11px] text-[#94A3B8] inline-flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-[#00F0FF]" aria-hidden="true" />
                    Pilot Zones
                  </span>
                  <p className="mt-1 font-display text-2xl font-bold text-[#00F0FF]">
                    <AnimatedCounter value={neighborhoodRows.length} />
                  </p>
                </div>

                <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4">
                  <span className="text-[11px] text-[#94A3B8] inline-flex items-center gap-1">
                    <CloudSun className="w-3 h-3 text-[#38BDF8]" aria-hidden="true" />
                    Weather &amp; AQI
                  </span>
                  <p className="mt-1 font-display text-base font-bold text-[#F8FAFC] truncate">
                    {weather?.available && weather.current
                      ? `${weather.current.temperatureC}°C · ${weather.current.condition}`
                      : 'Unavailable'}
                  </p>
                  <p className="text-[10px] font-mono-telemetry text-[#94A3B8]">
                    {airQuality?.available && airQuality.current
                      ? `US AQI ${airQuality.current.aqi ?? '—'} (Modeled)`
                      : 'AQI unavailable'}
                  </p>
                </div>
              </div>

              {/* Documented Methodology Note */}
              <p className="text-[11px] font-mono-telemetry text-[#94A3B8] flex items-start gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-[#00F0FF] shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  ECG Method: BPM = min(120, 60 + 1.4 × Active + 0.6 × Resolved); QRS spike amplitude
                  scales with Active + Under Review load. Green (&lt;78 BPM), Amber (78–95 BPM), Coral
                  (&ge;96 BPM).
                </span>
              </p>
            </>
          )}
        </GlassCard>

        {/* Secondary Analytics Grid: Neighborhood Pulse + City Health Index + Historical Trends */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Neighborhood-wise Heartbeat Comparison */}
          <GlassCard interactive={false} className="p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <span className="font-mono-telemetry text-[11px] uppercase tracking-wider text-[#00F0FF]">
                  Corridor Vital Comparison
                </span>
                <h3 className="mt-1 font-display text-lg font-bold text-[#F8FAFC]">
                  Neighborhood Heartbeats
                </h3>
              </div>
              <DataSourceIndicator
                kind={dbConnected ? 'live' : demoActive ? 'simulated' : 'unavailable'}
              />
            </div>

            <div className="space-y-3">
              {neighborhoodRows.map((nb) => (
                <div
                  key={nb.id}
                  className="rounded-xl bg-white/[0.03] border border-white/10 p-3 space-y-2"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#F8FAFC] flex items-center gap-2">
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: nb.color }}
                        aria-hidden="true"
                      />
                      {nb.name}
                    </span>
                    <span className="font-mono-telemetry text-[#CBD5E1]">
                      {nb.bpm} BPM · {nb.active} active / {nb.resolved} resolved
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.min(100, Math.round(((nb.bpm - 50) / 70) * 100))}%`,
                        backgroundColor: nb.color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>

          {/* City Health Index (Transparent Calculation) */}
          <CityHealthGauge health={overview?.healthIndex ?? null} loading={loading && !overview} />

          {/* Historical Activity Chart */}
          <TrendChart
            series={trendSeries}
            databaseConnected={dbConnected || demoActive}
            loading={loading && !overview}
          />
        </div>

        {/* Live Activity Ticker Link Note */}
        <div className="flex items-center justify-end gap-2 text-[11px] font-mono-telemetry text-[#64748B]">
          <Activity className="w-3.5 h-3.5 text-[#10B981]" aria-hidden="true" />
          <span>Synced with Live Activity Ticker &amp; Supabase Realtime channel</span>
          <Sparkles className="w-3 h-3 text-[#00F0FF]" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
