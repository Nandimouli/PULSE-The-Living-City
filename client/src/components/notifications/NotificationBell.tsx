import { useEffect, useRef, useState } from 'react';
import { Bell } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useNotifications } from '../../hooks/useNotifications';
import { NotificationCenter } from './NotificationCenter';

interface NotificationBellProps {
  onSelectReport?: (reportId: string) => void;
}

export function NotificationBell({ onSelectReport }: NotificationBellProps) {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const { user } = useAuth();
  const { items, unreadCount, loading, markRead, markAllRead } = useNotifications(user?.id ?? null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  return (
    <div ref={wrapperRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={`Notifications (${unreadCount} unread)`}
        aria-expanded={open}
        className="relative inline-flex items-center justify-center w-10 h-10 rounded-full bg-white/[0.06] border border-white/15 text-[#F8FAFC] hover:border-[#00F0FF]/50 transition-colors cursor-pointer"
      >
        <Bell className="w-4 h-4 text-[#00F0FF]" aria-hidden="true" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#FF4D6D] text-[#F8FAFC] font-mono-telemetry text-[10px] font-bold flex items-center justify-center">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <NotificationCenter
          items={items}
          unreadCount={unreadCount}
          loading={loading}
          authenticated={Boolean(user)}
          onMarkRead={markRead}
          onMarkAllRead={markAllRead}
          onSelectReport={onSelectReport}
          onClose={() => setOpen(false)}
        />
      )}
    </div>
  );
}
