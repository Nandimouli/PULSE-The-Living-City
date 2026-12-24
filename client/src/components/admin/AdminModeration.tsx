import { useCallback, useEffect, useState } from 'react';
import { Flag, History, ShieldAlert } from 'lucide-react';
import {
  fetchAdminAuditLogs,
  fetchModerationQueue,
  moderateCommentAction,
  type AdminAuditLogRow,
  type AdminReportRow,
} from '../../services/adminService';
import { GlassCard } from '../common/GlassCard';
import { PulseButton } from '../common/PulseButton';

export function AdminModeration() {
  const [pendingReports, setPendingReports] = useState<AdminReportRow[]>([]);
  const [flaggedComments, setFlaggedComments] = useState<
    {
      id: string;
      report_code: string;
      comment: string;
      author_name: string;
      flag_count: number;
    }[]
  >([]);
  const [duplicateReports, setDuplicateReports] = useState<AdminReportRow[]>([]);
  const [auditLogs, setAuditLogs] = useState<AdminAuditLogRow[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [queue, logs] = await Promise.all([fetchModerationQueue(), fetchAdminAuditLogs()]);
      setPendingReports(queue.pendingReports);
      setFlaggedComments(queue.flaggedComments);
      setDuplicateReports(queue.duplicateReports);
      setAuditLogs(logs);
    } catch {
      // Handled gracefully with empty states
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleCommentDecision = async (commentId: string, action: 'dismiss' | 'remove') => {
    await moderateCommentAction(commentId, action);
    await load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-bold text-[#F8FAFC]">Community Moderation</h2>
        <p className="text-xs text-[#94A3B8]">
          Review pending submissions, flagged comments, duplicates, and accountability logs
        </p>
      </div>

      {loading ? (
        <p className="text-xs text-[#94A3B8]">Loading moderation queue...</p>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Flagged Comments */}
          <GlassCard interactive={false} className="p-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-mono-telemetry text-[#FF4D6D]">
              <Flag className="w-4 h-4" aria-hidden="true" />
              <span>Flagged Comments ({flaggedComments.length})</span>
            </div>
            {flaggedComments.length === 0 ? (
              <p className="text-xs text-[#94A3B8]">No flagged comments awaiting review.</p>
            ) : (
              <ul className="space-y-2.5">
                {flaggedComments.map((fc) => (
                  <li key={fc.id} className="rounded-xl bg-white/[0.04] border border-white/10 p-3 space-y-2">
                    <div className="flex justify-between text-[11px] font-mono-telemetry text-[#94A3B8]">
                      <span>{fc.author_name} · {fc.report_code}</span>
                      <span className="text-[#FF4D6D]">{fc.flag_count} flag(s)</span>
                    </div>
                    <p className="text-xs text-[#F8FAFC]">{fc.comment}</p>
                    <div className="flex gap-2">
                      <PulseButton variant="secondary" size="sm" onClick={() => handleCommentDecision(fc.id, 'dismiss')}>
                        Dismiss
                      </PulseButton>
                      <PulseButton variant="coral" size="sm" onClick={() => handleCommentDecision(fc.id, 'remove')}>
                        Remove Comment
                      </PulseButton>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </GlassCard>

          {/* Pending & Duplicates */}
          <GlassCard interactive={false} className="p-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-mono-telemetry text-[#F59E0B]">
              <ShieldAlert className="w-4 h-4" aria-hidden="true" />
              <span>Pending ({pendingReports.length}) · Duplicates ({duplicateReports.length})</span>
            </div>
            {pendingReports.length === 0 ? (
              <p className="text-xs text-[#94A3B8]">No pending reports in the queue.</p>
            ) : (
              <ul className="space-y-2 max-h-64 overflow-y-auto">
                {pendingReports.map((p) => (
                  <li key={p.id} className="rounded-xl bg-white/[0.04] border border-white/10 p-2.5 text-xs flex justify-between gap-2">
                    <span className="text-[#F8FAFC] truncate">{p.report_code} · {p.title}</span>
                    <span className="font-mono-telemetry text-[#F59E0B] shrink-0">{p.status}</span>
                  </li>
                ))}
              </ul>
            )}
          </GlassCard>
        </div>
      )}

      {/* Audit Logs */}
      <GlassCard interactive={false} className="p-5 space-y-3">
        <div className="flex items-center gap-2 text-xs font-mono-telemetry text-[#00F0FF]">
          <History className="w-4 h-4" aria-hidden="true" />
          <span>Administrative Audit Trail</span>
        </div>
        {auditLogs.length === 0 ? (
          <p className="text-xs text-[#94A3B8]">No audit events recorded yet.</p>
        ) : (
          <ul className="space-y-2 max-h-64 overflow-y-auto">
            {auditLogs.map((log) => (
              <li key={log.id} className="rounded-xl bg-white/[0.03] px-3 py-2 text-xs flex flex-wrap justify-between gap-2">
                <span className="text-[#F8FAFC]">
                  <strong className="text-[#00F0FF]">{log.report_code}</strong> · {log.new_status} — {log.event_description}
                </span>
                <span className="font-mono-telemetry text-[11px] text-[#94A3B8]">
                  {log.actor_name ?? 'System'} · {new Date(log.created_at).toLocaleString()}
                </span>
              </li>
            ))}
          </ul>
        )}
      </GlassCard>
    </div>
  );
}
