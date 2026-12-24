import { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { useCityIntelligence } from '../../hooks/useCityIntelligence';
import { GlassCard } from '../common/GlassCard';
import { SectionHeading } from '../common/SectionHeading';
import { AirQualityGauge } from './AirQualityGauge';
import { CityHealthGauge } from './CityHealthGauge';
import { CityInsightCard } from './CityInsightCard';
import { DataSourceIndicator } from './DataSourceIndicator';
import { NeighborhoodComparison } from './NeighborhoodComparison';
import { TrendChart } from './TrendChart';
import { WeatherIntelligence } from './WeatherIntelligence';

export function CityIntelligenceDashboard() {
  const [windowDays, setWindowDays] = useState(30);
  const { overview, insights, trends, neighborhoods, loading, error, reload } =
    useCityIntelligence(windowDays, 14);

  return (
    <section id="intelligence" className="relative py-20 sm:py-28 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <SectionHeading
          eyebrow="City Intelligence Dashboard"
          badge="Phase 6 Smart Layer"
          title="Visakhapatnam Urban Intelligence"
          description="Combines real PostgreSQL report analytics, the experimental PULSE City Health Index, and cached Open-Meteo weather and modeled air-quality telemetry."
        />

        {/* Controls Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {[7, 30, 90].map((days) => (
              <button
                key={days}
                type="button"
                onClick={() => setWindowDays(days)}
                className={`min-h-[36px] px-3.5 py-1.5 rounded-full font-mono-telemetry text-xs cursor-pointer transition-colors ${
                  windowDays === days
                    ? 'bg-[#00F0FF] text-[#060913] font-semibold'
                    : 'bg-white/[0.05] text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                {days}D Window
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            {overview?.updatedAt && (
              <span className="font-mono-telemetry text-[11px] text-[#94A3B8]">
                Updated {new Date(overview.updatedAt).toLocaleTimeString()}
              </span>
            )}
            <button
              type="button"
              onClick={reload}
              aria-label="Refresh city intelligence"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.06] border border-white/15 text-xs text-[#F8FAFC] hover:border-[#00F0FF]/50 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {error && (
          <div className="rounded-2xl bg-[#F59E0B]/10 border border-[#F59E0B]/30 p-4 text-xs text-[#F8FAFC]">
            Intelligence API notice: {error}
          </div>
        )}

        {/* Top Summary Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Active Reports', value: overview?.stats.activeReports ?? 0, tone: 'text-[#FF4D6D]' },
            { label: 'Resolved Reports', value: overview?.stats.resolvedReports ?? 0, tone: 'text-[#10B981]' },
            { label: 'Approved Total', value: overview?.stats.totalPublicReports ?? 0, tone: 'text-[#00F0FF]' },
            { label: 'Participants', value: overview?.stats.totalParticipants ?? 0, tone: 'text-[#8B5CF6]' },
          ].map((stat) => (
            <GlassCard key={stat.label} interactive={false} className="p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-[#94A3B8]">{stat.label}</span>
                <DataSourceIndicator kind={overview?.databaseConnected ? 'live' : 'unavailable'} />
              </div>
              <p className={`mt-2 font-display text-2xl sm:text-3xl font-bold ${stat.tone}`}>
                {overview?.databaseConnected ? stat.value : '—'}
              </p>
            </GlassCard>
          ))}
        </div>

        {/* Health Index + Weather */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <CityHealthGauge health={overview?.healthIndex ?? null} loading={loading} />
          <WeatherIntelligence weather={overview?.weather ?? null} loading={loading} />
        </div>

        {/* Air Quality + Trends */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <AirQualityGauge airQuality={overview?.airQuality ?? null} loading={loading} />
          <TrendChart
            series={trends?.series ?? []}
            databaseConnected={Boolean(trends?.databaseConnected)}
            loading={loading}
          />
        </div>

        {/* Insights & Recommendations */}
        <CityInsightCard insightsData={insights} />

        {/* Neighborhood Comparison */}
        <NeighborhoodComparison data={neighborhoods} />
      </div>
    </section>
  );
}
