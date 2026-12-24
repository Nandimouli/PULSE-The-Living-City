import { useEffect, useState } from 'react';
import { fetchAdminAnalytics } from '../../services/adminService';
import { GlassCard } from '../common/GlassCard';

export function AdminAnalytics() {
  const [days, setDays] = useState(30);
  const [data, setData] = useState<Awaited<ReturnType<typeof fetchAdminAnalytics>> | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setErrorMsg(null);
    fetchAdminAnalytics(days)
      .then(setData)
      .catch((err) => {
        setData(null);
        setErrorMsg(err instanceof Error ? err.message : 'Unable to load analytics.');
      })
      .finally(() => setLoading(false));
  }, [days]);

  useEffect(() => {
    setLoading(true);
    fetchAdminAnalytics(days)
      .then(setData)
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [days]);

  const maxOverTime = Math.max(1, ...(data?.overTime.map((d) => d.count) ?? [1]));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-[#F8FAFC]">Advanced Analytics</h2>
          <p className="text-xs text-[#94A3B8]">Computed directly from PostgreSQL report records</p>
        </div>

        <div className="flex gap-2">
          {[7, 30, 90].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDays(d)}
              className={`px-3 py-1.5 rounded-full font-mono-telemetry text-xs cursor-pointer ${
                days === d
                  ? 'bg-[#00F0FF] text-[#060913] font-semibold'
                  : 'bg-white/[0.05] text-[#94A3B8]'
              }`}
            >
              {d}D
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <p className="text-xs text-[#94A3B8]">Loading analytics...</p>
      ) : !data ? (
        <GlassCard interactive={false} className="p-6 text-xs text-[#FF4D6D]">
          {errorMsg ?? 'Analytics unavailable.'}
        </GlassCard>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <GlassCard interactive={false} className="p-5 space-y-3">
            <h3 className="font-display text-base font-bold text-[#F8FAFC]">Reports Over Time</h3>
            <div className="h-32 flex items-end gap-1">
              {data.overTime.map((pt) => (
                <div
                  key={pt.day}
                  title={`${pt.day}: ${pt.count}`}
                  className="flex-1 rounded-t bg-[#00F0FF]/80"
                  style={{ height: `${Math.max(4, (pt.count / maxOverTime) * 100)}%` }}
                />
              ))}
            </div>
          </GlassCard>

          <GlassCard interactive={false} className="p-5 space-y-3">
            <h3 className="font-display text-base font-bold text-[#F8FAFC]">By Category &amp; Priority</h3>
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="space-y-1.5">
                <span className="font-mono-telemetry text-[11px] text-[#94A3B8]">Categories</span>
                {data.byCategory.map((c) => (
                  <div key={c.category} className="flex justify-between">
                    <span>{c.category}</span>
                    <span className="font-mono-telemetry text-[#00F0FF]">{c.count}</span>
                  </div>
                ))}
              </div>
              <div className="space-y-1.5">
                <span className="font-mono-telemetry text-[11px] text-[#94A3B8]">Priorities</span>
                {data.byPriority.map((p) => (
                  <div key={p.priority} className="flex justify-between">
                    <span>{p.priority}</span>
                    <span className="font-mono-telemetry text-[#FF4D6D]">{p.count}</span>
                  </div>
                ))}
              </div>
            </div>
          </GlassCard>
        </div>
      )}
    </div>
  );
}
