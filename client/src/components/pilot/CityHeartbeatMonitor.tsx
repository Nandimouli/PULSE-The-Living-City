import { useReducedMotion } from 'framer-motion';
import { Activity, CloudSun, MapPin, ShieldCheck, Users } from 'lucide-react';
import { useCityIntelligence } from '../../hooks/useCityIntelligence';
import { GlassCard } from '../common/GlassCard';
import { SectionHeading } from '../common/SectionHeading';
import { DataSourceIndicator } from '../intelligence/DataSourceIndicator';

export function CityHeartbeatMonitor() {
  const shouldReduceMotion = useReducedMotion();
  const { overview } = useCityIntelligence(30, 14);

  const dbConnected = Boolean(overview?.databaseConnected);
  const activeCount = overview?.stats.activeReports ?? 0;
  const resolvedCount = overview?.stats.resolvedReports ?? 0;
  const participants = overview?.stats.totalParticipants ?? 0;
  const weather = overview?.weather;

  const pulseBpm = Math.min(120, Math.round(60 + activeCount * 1.4 + resolvedCount * 0.6));
  const activityLevel =
    pulseBpm >= 95
      ? 'Elevated Civic Activity'
      : pulseBpm >= 75
        ? 'Steady Urban Pulse'
        : 'Calm Baseline';

  return (
    <section id="heartbeat" className="relative py-16 sm:py-24 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <SectionHeading
          eyebrow="Live City Heartbeat"
          badge="Real Telemetry Only"
          title="The Pulse of Visakhapatnam"
          description="Real-time Visakhapatnam environmental conditions from Open-Meteo combined with verified PostgreSQL civic report counts."
        />

        <GlassCard interactive={false} className="p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-white/10">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-[#00F0FF]/15 border border-[#00F0FF]/35 flex items-center justify-center">
                <Activity
                  className={`w-6 h-6 text-[#00F0FF] ${shouldReduceMotion ? '' : 'animate-pulse'}`}
                  aria-hidden="true"
                />
              </div>
              <div>
                <span className="font-mono-telemetry text-xs text-[#00F0FF] uppercase tracking-wider">
                  {activityLevel}
                </span>
                <div className="flex items-baseline gap-2">
                  <span className="font-display text-3xl sm:text-4xl font-bold text-[#F8FAFC]">
                    {pulseBpm}
                  </span>
                  <span className="font-mono-telemetry text-xs text-[#94A3B8]">
                    PULSE INDEX / BPM
                  </span>
                </div>
              </div>
            </div>

            <DataSourceIndicator
              kind={dbConnected ? 'live' : weather?.available ? 'live' : 'unavailable'}
              customLabel={
                dbConnected
                  ? 'Live DB + Weather'
                  : weather?.available
                    ? 'Live Weather · DB Offline'
                    : 'Offline'
              }
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4">
              <span className="text-xs text-[#94A3B8]">Active Reports</span>
              <p className="mt-1 font-display text-2xl font-bold text-[#FF4D6D]">
                {dbConnected ? activeCount : 0}
              </p>
            </div>
            <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4">
              <span className="text-xs text-[#94A3B8]">Resolved Issues</span>
              <p className="mt-1 font-display text-2xl font-bold text-[#10B981]">
                {dbConnected ? resolvedCount : 0}
              </p>
            </div>
            <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4">
              <span className="text-xs text-[#94A3B8] inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-[#00F0FF]" aria-hidden="true" />
                Pilot Corridors
              </span>
              <p className="mt-1 font-display text-2xl font-bold text-[#00F0FF]">5</p>
            </div>
            <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4">
              <span className="text-xs text-[#94A3B8] inline-flex items-center gap-1">
                <CloudSun className="w-3.5 h-3.5 text-[#8B5CF6]" aria-hidden="true" />
                Vizag Weather
              </span>
              <p className="mt-1 font-display text-xl font-bold text-[#F8FAFC]">
                {weather?.available && weather.current
                  ? `${weather.current.temperatureC}°C · ${weather.current.condition}`
                  : 'Loading...'}
              </p>
            </div>
            <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4 col-span-2 sm:col-span-1">
              <span className="text-xs text-[#94A3B8] inline-flex items-center gap-1">
                <Users className="w-3.5 h-3.5 text-[#10B981]" aria-hidden="true" />
                Participants
              </span>
              <p className="mt-1 font-display text-2xl font-bold text-[#8B5CF6]">
                {dbConnected ? participants : 0}
              </p>
            </div>
          </div>

          <p className="text-[11px] font-mono-telemetry text-[#94A3B8] flex items-center gap-2">
            <ShieldCheck className="w-3.5 h-3.5 text-[#00F0FF] shrink-0" aria-hidden="true" />
            <span>
              Formula: min(120, 60 + 1.4 × Active + 0.6 × Resolved).{' '}
              {dbConnected
                ? 'Calculated from approved PostgreSQL civic records.'
                : 'Weather is live from Open-Meteo; connect PostgreSQL for live report counts.'}
            </span>
          </p>
        </GlassCard>
      </div>
    </section>
  );
}
