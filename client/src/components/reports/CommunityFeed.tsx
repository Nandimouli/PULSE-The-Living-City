import { useCallback, useEffect, useState } from 'react';
import { Eye, MapPin, MessageSquare, Radio, ThumbsUp } from 'lucide-react';
import { useNeighborhoods } from '../../hooks/useNeighborhoods';
import { useRealtimeReports } from '../../hooks/useRealtimeReports';
import { type ApiReport, fetchReports } from '../../services/reportService';
import type { IssueCategory } from '../../types/pulse';
import { ISSUE_CATEGORY_META } from '../../utils/geoDemoData';
import { GlassCard } from '../common/GlassCard';
import { PulseButton } from '../common/PulseButton';
import { RealtimeConnectionStatus } from '../common/RealtimeConnectionStatus';

interface CommunityFeedProps {
  onSelectReport: (reportId: string) => void;
}

type FeedSort = 'newest' | 'most_confirmed' | 'recently_resolved';

function formatRelativeTime(iso: string): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 60) return 'just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  return `${Math.floor(diffSec / 86400)}d ago`;
}

export function CommunityFeed({ onSelectReport }: CommunityFeedProps) {
  const { neighborhoods } = useNeighborhoods();
  const [sort, setSort] = useState<FeedSort>('newest');
  const [category, setCategory] = useState<IssueCategory | ''>('');
  const [status, setStatus] = useState<string>('');
  const [neighborhoodId, setNeighborhoodId] = useState<string>('');
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<ApiReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [offlineError, setOfflineError] = useState<string | null>(null);

  const loadFeed = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchReports({
        sort,
        category: category || undefined,
        status: status || undefined,
        neighborhoodId: neighborhoodId || undefined,
        page,
        limit: 6,
      });
      setItems(res.items);
      setOfflineError(null);
    } catch (err) {
      setItems([]);
      setOfflineError(
        err instanceof Error
          ? err.message
          : 'Backend database unavailable. Connect PostgreSQL/Supabase to view live approved activity.'
      );
    } finally {
      setLoading(false);
    }
  }, [sort, category, status, neighborhoodId, page]);

  useEffect(() => {
    loadFeed();
  }, [loadFeed]);

  useRealtimeReports(loadFeed);

  return (
    <GlassCard interactive={false} className="p-6 sm:p-7 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10">
        <div className="flex items-center gap-2.5">
          <Radio className="w-4 h-4 text-[#00F0FF]" aria-hidden="true" />
          <div>
            <h3 className="font-display text-lg sm:text-xl font-bold text-[#F8FAFC]">
              Live Community Activity Feed
            </h3>
            <p className="text-xs text-[#94A3B8]">
              Approved public civic reports, confirmations, and status updates
            </p>
          </div>
        </div>
        <RealtimeConnectionStatus />
      </div>

      {/* Sort Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Feed sort order">
          {[
            { id: 'newest', label: 'Latest Activity' },
            { id: 'most_confirmed', label: 'Most Confirmed' },
            { id: 'recently_resolved', label: 'Recently Resolved' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={sort === tab.id}
              onClick={() => {
                setSort(tab.id as FeedSort);
                setPage(1);
              }}
              className={`min-h-[36px] px-3.5 py-1.5 rounded-full text-xs font-medium cursor-pointer transition-colors ${
                sort === tab.id
                  ? 'bg-[#00F0FF] text-[#060913] font-semibold'
                  : 'bg-white/[0.05] text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <select
          aria-label="Filter by neighborhood"
          value={neighborhoodId}
          onChange={(e) => {
            setNeighborhoodId(e.target.value);
            setPage(1);
          }}
          className="rounded-xl bg-[#0D1326] border border-white/15 px-3 py-2 text-xs text-[#F8FAFC]"
        >
          <option value="">All Neighborhoods</option>
          {neighborhoods.map((n) => (
            <option key={n.id} value={n.id}>
              {n.name}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by category"
          value={category}
          onChange={(e) => {
            setCategory(e.target.value as IssueCategory | '');
            setPage(1);
          }}
          className="rounded-xl bg-[#0D1326] border border-white/15 px-3 py-2 text-xs text-[#F8FAFC]"
        >
          <option value="">All Categories</option>
          {(Object.keys(ISSUE_CATEGORY_META) as IssueCategory[]).map((cat) => (
            <option key={cat} value={cat}>
              {ISSUE_CATEGORY_META[cat].label}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by status"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="rounded-xl bg-[#0D1326] border border-white/15 px-3 py-2 text-xs text-[#F8FAFC]"
        >
          <option value="">All Public Statuses</option>
          <option value="Verified">Verified</option>
          <option value="Assigned">Assigned</option>
          <option value="In Progress">In Progress</option>
          <option value="Resolved">Resolved</option>
        </select>
      </div>

      {/* Feed Content */}
      {loading ? (
        <p className="py-8 text-center text-xs text-[#94A3B8]">Loading live community feed...</p>
      ) : offlineError ? (
        <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-6 text-center space-y-2">
          <p className="font-display text-sm font-semibold text-[#F8FAFC]">
            Live Feed Unavailable (Backend/DB Offline)
          </p>
          <p className="text-xs text-[#94A3B8] max-w-md mx-auto">{offlineError}</p>
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-6 text-center space-y-1.5">
          <p className="font-display text-sm font-semibold text-[#F8FAFC]">
            No Approved Public Activity Yet
          </p>
          <p className="text-xs text-[#94A3B8]">
            Submitted reports appear here automatically once approved by a moderator.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl bg-white/[0.04] border border-white/10 p-4 flex flex-col justify-between gap-3 hover:border-[#00F0FF]/35 transition-colors"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-[11px] font-mono-telemetry">
                  <span className="text-[#00F0FF]">
                    {ISSUE_CATEGORY_META[item.category]?.shortLabel ?? item.category}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-white/10 text-[#F8FAFC]">
                    {item.status}
                  </span>
                </div>
                <h4 className="mt-1.5 font-display text-base font-semibold text-[#F8FAFC]">
                  {item.title}
                </h4>
                <div className="mt-2 flex flex-wrap items-center gap-3 text-[11px] text-[#94A3B8]">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-[#8B5CF6]" aria-hidden="true" />
                    {item.neighborhood_name ?? 'Visakhapatnam'}
                  </span>
                  <span className="font-mono-telemetry">{formatRelativeTime(item.created_at)}</span>
                </div>
              </div>

              <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                <div className="flex items-center gap-3 text-xs font-mono-telemetry text-[#94A3B8]">
                  <span className="inline-flex items-center gap-1">
                    <ThumbsUp className="w-3.5 h-3.5 text-[#00F0FF]" aria-hidden="true" />
                    {item.confirmation_count ?? 0}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MessageSquare className="w-3.5 h-3.5 text-[#8B5CF6]" aria-hidden="true" />
                    {item.comment_count ?? 0}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectReport(item.id)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#00F0FF] hover:underline cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>View Report</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {items.length > 0 && (
        <div className="flex items-center justify-between pt-2">
          <PulseButton
            variant="ghost"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            Previous
          </PulseButton>
          <span className="font-mono-telemetry text-xs text-[#94A3B8]">Page {page}</span>
          <PulseButton
            variant="ghost"
            size="sm"
            disabled={items.length < 6}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </PulseButton>
        </div>
      )}
    </GlassCard>
  );
}
