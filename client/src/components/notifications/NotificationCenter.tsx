import { CheckCheck, Inbox } from 'lucide-react';
import type { NotificationItem } from '../../services/notificationService';

interface NotificationCenterProps {
  items: NotificationItem[];
  unreadCount: number;
  loading: boolean;
  authenticated: boolean;
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onSelectReport?: (reportId: string) => void;
  onClose: () => void;
}

export function NotificationCenter({
  items,
  unreadCount,
  loading,
  authenticated,
  onMarkRead,
  onMarkAllRead,
  onSelectReport,
  onClose,
}: NotificationCenterProps) {
  return (
    <div
      className="absolute right-0 mt-3 w-80 sm:w-96 rounded-2xl glass-surface border border-white/15 shadow-2xl p-4 z-50"
      role="region"
      aria-label="Notification Center"
    >
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/10">
        <div>
          <h4 className="font-display text-sm font-bold text-[#F8FAFC]">Notifications</h4>
          <p className="text-[11px] font-mono-telemetry text-[#94A3B8]">
            {unreadCount} unread
          </p>
        </div>

        {authenticated && unreadCount > 0 && (
          <button
            type="button"
            onClick={onMarkAllRead}
            className="inline-flex items-center gap-1 text-[11px] font-mono-telemetry text-[#00F0FF] hover:underline cursor-pointer"
          >
            <CheckCheck className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Mark all read</span>
          </button>
        )}
      </div>

      {!authenticated ? (
        <p className="py-6 text-center text-xs text-[#94A3B8]">
          Sign in to receive real-time private alerts for your reports and followed issues.
        </p>
      ) : loading ? (
        <p className="py-6 text-center text-xs text-[#94A3B8]">Loading notifications...</p>
      ) : items.length === 0 ? (
        <div className="py-6 text-center text-xs text-[#94A3B8] space-y-2">
          <Inbox className="w-6 h-6 mx-auto text-[#94A3B8]/60" aria-hidden="true" />
          <p>No notifications yet.</p>
        </div>
      ) : (
        <ul className="mt-2 max-h-72 overflow-y-auto space-y-2 pr-1">
          {items.map((n) => {
            const unread = !n.read_at;
            return (
              <li
                key={n.id}
                className={`rounded-xl p-3 border text-xs transition-colors ${
                  unread
                    ? 'bg-[#00F0FF]/10 border-[#00F0FF]/30 text-[#F8FAFC]'
                    : 'bg-white/[0.03] border-white/10 text-[#94A3B8]'
                }`}
              >
                <p className="leading-relaxed">{n.message}</p>
                <div className="mt-2 flex items-center justify-between gap-2 text-[11px] font-mono-telemetry">
                  <span>{new Date(n.created_at).toLocaleString()}</span>
                  <div className="flex items-center gap-2">
                    {n.report_id && onSelectReport && (
                      <button
                        type="button"
                        onClick={() => {
                          if (unread) onMarkRead(n.id);
                          onSelectReport(n.report_id!);
                          onClose();
                        }}
                        className="text-[#00F0FF] hover:underline cursor-pointer"
                      >
                        View
                      </button>
                    )}
                    {unread && (
                      <button
                        type="button"
                        onClick={() => onMarkRead(n.id)}
                        className="text-[#10B981] hover:underline cursor-pointer"
                      >
                        Mark read
                      </button>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
