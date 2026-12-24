import { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { Activity, CloudSun, Radar, Wind } from 'lucide-react';
import {
  fetchRadarTelemetry,
  type RadarTelemetryResponse,
} from '../../services/intelligenceService';
import {
  fetchDirectVizagAirQuality,
  fetchDirectVizagWeather,
} from '../../services/openMeteoClient';
import type { DemoCivicMarker, IssueCategory, PilotNeighborhood } from '../../types/pulse';
import { ISSUE_CATEGORY_META } from '../../utils/geoDemoData';
import { GlassCard } from '../common/GlassCard';

interface PulseRadarProps {
  neighborhoods: PilotNeighborhood[];
  markers: DemoCivicMarker[];
  selectedNeighborhoodId: string | null;
  isDemoMode?: boolean;
}

export function PulseRadar({
  neighborhoods,
  markers,
  selectedNeighborhoodId,
}: PulseRadarProps) {
  const shouldReduceMotion = useReducedMotion();
  const [radarData, setRadarData] = useState<RadarTelemetryResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchRadarTelemetry()
      .then((res) => {
        if (active) setRadarData(res);
      })
      .catch(async () => {
        const [weather, airQuality] = await Promise.all([
          fetchDirectVizagWeather(),
          fetchDirectVizagAirQuality(),
        ]);
        if (active) {
          setRadarData({
            databaseConnected: false,
            totalApproved: 0,
            resolvedCount: 0,
            byCategory: [],
            byNeighborhood: [],
            weather,
            airQuality,
            updatedAt: new Date().toISOString(),
          });
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [markers.length]);

  const categoryTotals = (Object.keys(ISSUE_CATEGORY_META) as IssueCategory[]).map((cat) => {
    const apiCount = radarData?.byCategory.find((c) => c.category === cat)?.count;
    const localCount = markers.filter((m) => m.category === cat).length;
    return {
      category: cat,
      meta: ISSUE_CATEGORY_META[cat],
      count: radarData?.databaseConnected ? apiCount ?? localCount : localCount,
    };
  });

  const maxCat = Math.max(1, ...categoryTotals.map((c) => c.count));
  const weather = radarData?.weather;
  const aq = radarData?.airQuality;

  return (
    <GlassCard interactive={false} className="p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#00F0FF]/10 border border-[#00F0FF]/25 flex items-center justify-center">
            <Radar className="w-4 h-4 text-[#00F0FF]" aria-hidden="true" />
          </div>
          <div>
            <h3 className="font-display text-base sm:text-lg font-bold text-[#F8FAFC]">
              Pulse Radar (Live API)
            </h3>
            <p className="text-[11px] font-mono-telemetry text-[#94A3B8]">
              {radarData?.databaseConnected
                ? `Live DB (${radarData.totalApproved} Approved · ${radarData.resolvedCount} Resolved) + Open-Meteo`
                : 'Open-Meteo Live Visakhapatnam Telemetry · DB Offline (0 Reports)'}
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 text-[11px] font-mono-telemetry px-2.5 py-1 rounded-full bg-[#10B981]/15 text-[#10B981]">
          <Activity className="w-3 h-3" aria-hidden="true" />
          {loading ? 'Syncing API...' : 'Live Radar API'}
        </span>
      </div>

      {/* Live Weather & Air Quality Strip */}
      <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3">
          <span className="text-[11px] font-mono-telemetry text-[#94A3B8] inline-flex items-center gap-1">
            <CloudSun className="w-3.5 h-3.5 text-[#00F0FF]" aria-hidden="true" />
            Temp (Vizag)
          </span>
          <p className="mt-1 font-display text-lg font-bold text-[#F8FAFC]">
            {weather?.available && weather.current ? `${weather.current.temperatureC}°C` : '—'}
          </p>
        </div>
        <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3">
          <span className="text-[11px] font-mono-telemetry text-[#94A3B8]">Wind / Rain</span>
          <p className="mt-1 font-display text-lg font-bold text-[#00F0FF]">
            {weather?.available && weather.current
              ? `${weather.current.windSpeedKmh} km/h · ${weather.current.rainProbability ?? 0}%`
              : '—'}
          </p>
        </div>
        <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3">
          <span className="text-[11px] font-mono-telemetry text-[#94A3B8] inline-flex items-center gap-1">
            <Wind className="w-3.5 h-3.5 text-[#10B981]" aria-hidden="true" />
            US AQI
          </span>
          <p className="mt-1 font-display text-lg font-bold text-[#10B981]">
            {aq?.available && aq.current ? `${aq.current.aqi} (${aq.current.category})` : '—'}
          </p>
        </div>
        <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3">
          <span className="text-[11px] font-mono-telemetry text-[#94A3B8]">PM2.5</span>
          <p className="mt-1 font-display text-lg font-bold text-[#8B5CF6]">
            {aq?.available && aq.current ? `${aq.current.pm25} µg/m³` : '—'}
          </p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        {/* Visual Radar Dish */}
        <div className="md:col-span-4 flex flex-col items-center justify-center">
          <div className="relative w-44 h-44 rounded-full border border-[#00F0FF]/25 bg-[#060913]/85 flex items-center justify-center overflow-hidden">
            <div className="absolute w-32 h-32 rounded-full border border-[#00F0FF]/15" />
            <div className="absolute w-20 h-20 rounded-full border border-[#8B5CF6]/25" />
            <div className="absolute inset-x-0 h-[1px] bg-white/10" />
            <div className="absolute inset-y-0 w-[1px] bg-white/10" />

            {!shouldReduceMotion && (
              <div
                className="absolute inset-0 rounded-full animate-spin"
                style={{
                  animationDuration: '6s',
                  background:
                    'conic-gradient(from 0deg, rgba(0,240,255,0.28) 0deg, rgba(0,240,255,0) 65deg)',
                }}
              />
            )}

            <span className="w-3 h-3 rounded-full bg-[#00F0FF] shadow-[0_0_12px_#00F0FF]" />
          </div>
          <span className="mt-2.5 text-[11px] font-mono-telemetry text-[#94A3B8]">
            {markers.length} Approved Report Signals
          </span>
        </div>

        {/* Category Distribution */}
        <div className="md:col-span-4 space-y-2.5">
          <p className="font-mono-telemetry text-[11px] uppercase tracking-wider text-[#94A3B8]">
            Approved Category Distribution
          </p>
          {categoryTotals.map(({ category, meta, count }) => (
            <div key={category} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#F8FAFC]">{meta.shortLabel}</span>
                <span className="font-mono-telemetry text-[#94A3B8]">{count}</span>
              </div>
              <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${count > 0 ? (count / maxCat) * 100 : 0}%`,
                    backgroundColor: meta.color,
                  }}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Neighborhood Activity */}
        <div className="md:col-span-4 space-y-2">
          <p className="font-mono-telemetry text-[11px] uppercase tracking-wider text-[#94A3B8]">
            Pilot Area Reports
          </p>
          {neighborhoods.map((n) => {
            const apiCount = radarData?.byNeighborhood.find((b) => b.slug === n.id)?.count;
            const count = radarData?.databaseConnected
              ? apiCount ?? markers.filter((m) => m.neighborhoodId === n.id).length
              : markers.filter((m) => m.neighborhoodId === n.id).length;
            const isSelected = n.id === selectedNeighborhoodId;
            return (
              <div
                key={n.id}
                className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs border ${
                  isSelected
                    ? 'bg-[#00F0FF]/10 border-[#00F0FF]/40 text-[#F8FAFC]'
                    : 'bg-white/[0.03] border-white/10 text-[#94A3B8]'
                }`}
              >
                <span className="font-medium">{n.name}</span>
                <span className="font-mono-telemetry text-[#00F0FF]">{count}</span>
              </div>
            );
          })}
        </div>
      </div>
    </GlassCard>
  );
}
