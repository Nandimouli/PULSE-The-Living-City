import type { AdminOverviewData } from '../../services/adminService';
import { GlassCard } from '../common/GlassCard';
import { DataSourceIndicator } from '../intelligence/DataSourceIndicator';

interface AdminOverviewProps {
  data: AdminOverviewData | null;
  loading: boolean;
  error: string | null;
}

export function AdminOverview({ data, loading, error }: AdminOverviewProps) {
  const cards = [
    { label: 'Registered Citizens', value: data?.totalCitizens ?? '—', tone: 'text-[#00F0FF]' },
    { label: 'Total City Reports', value: data?.totalReports ?? '—', tone: 'text-[#F8FAFC]' },
    { label: 'Pending Review', value: data?.pendingReports ?? '—', tone: 'text-[#F59E0B]' },
    { label: 'Verified Reports', value: data?.verifiedReports ?? '—', tone: 'text-[#00F0FF]' },
    { label: 'Resolved Reports', value: data?.resolvedReports ?? '—', tone: 'text-[#10B981]' },
    { label: 'Critical Issues', value: data?.criticalIssues ?? '—', tone: 'text-[#FF4D6D]' },
    { label: 'Active Corridors', value: data?.activeNeighborhoods ?? '—', tone: 'text-[#8B5CF6]' },
    {
      label: 'Avg Resolution Time',
      value: data?.avgResolutionHours !== null && data?.avgResolutionHours !== undefined
        ? `${data.avgResolutionHours}h`
        : '—',
      tone: 'text-[#10B981]',
    },
    {
      label: 'Citizen Engagement',
      value: data
        ? `${data.engagement.confirmations + data.engagement.comments}`
        : '—',
      tone: 'text-[#8B5CF6]',
    },
    {
      label: 'City Health Index',
      value: data?.cityHealthIndex.sufficientData ? `${data.cityHealthIndex.score}/100` : 'Insufficient',
      tone: 'text-[#00F0FF]',
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-xl font-bold text-[#F8FAFC]">Command Overview</h2>
          <p className="text-xs text-[#94A3B8]">
            Live Visakhapatnam civic operations &amp; moderation telemetry
          </p>
        </div>
        <DataSourceIndicator kind={data ? 'live' : 'unavailable'} />
      </div>

      {error && (
        <div className="rounded-2xl bg-[#FF4D6D]/10 border border-[#FF4D6D]/35 p-4 text-xs text-[#F8FAFC]">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className="h-24 rounded-2xl bg-white/[0.04] animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {cards.map((c) => (
            <GlassCard key={c.label} interactive={false} className="p-4">
              <span className="block text-[11px] font-mono-telemetry text-[#94A3B8]">{c.label}</span>
              <span className={`mt-2 block font-display text-2xl font-bold ${c.tone}`}>
                {c.value}
              </span>
            </GlassCard>
          ))}
        </div>
      )}
    </div>
  );
}
