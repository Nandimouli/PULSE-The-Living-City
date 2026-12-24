import { useCallback, useEffect, useState } from 'react';
import { Megaphone } from 'lucide-react';
import {
  fetchAdminAnnouncements,
  publishAdminAnnouncement,
  type AdminAnnouncementRow,
} from '../../services/adminService';
import { GlassCard } from '../common/GlassCard';
import { PulseButton } from '../common/PulseButton';

export function AdminAnnouncements() {
  const [announcements, setAnnouncements] = useState<AdminAnnouncementRow[]>([]);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [severity, setSeverity] = useState<'info' | 'warning' | 'critical'>('info');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const list = await fetchAdminAnnouncements();
      setAnnouncements(list);
    } catch {
      setAnnouncements([]);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    try {
      await publishAdminAnnouncement({ title, message, severity });
      setTitle('');
      setMessage('');
      setStatusMsg('Announcement published to registered citizens.');
      await load();
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Failed to publish announcement.');
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-xl font-bold text-[#F8FAFC]">Notification &amp; Announcements</h2>
        <p className="text-xs text-[#94A3B8]">
          Publish city-wide civic alerts through the PostgreSQL notification pipeline
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <GlassCard interactive={false} className="lg:col-span-5 p-5">
          <form onSubmit={handlePublish} className="space-y-3.5">
            <div className="flex items-center gap-2 text-xs font-mono-telemetry text-[#00F0FF]">
              <Megaphone className="w-4 h-4" aria-hidden="true" />
              <span>New Announcement</span>
            </div>

            {statusMsg && <p className="text-xs text-[#10B981]">{statusMsg}</p>}

            <input
              type="text"
              required
              minLength={3}
              maxLength={160}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Announcement title"
              className="w-full rounded-xl bg-[#060913] border border-white/15 px-3 py-2 text-xs text-[#F8FAFC]"
            />

            <select
              aria-label="Severity"
              value={severity}
              onChange={(e) => setSeverity(e.target.value as 'info' | 'warning' | 'critical')}
              className="w-full rounded-xl bg-[#060913] border border-white/15 px-3 py-2 text-xs text-[#F8FAFC]"
            >
              <option value="info">Info</option>
              <option value="warning">Warning</option>
              <option value="critical">Critical</option>
            </select>

            <textarea
              required
              minLength={5}
              maxLength={1000}
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Announcement message..."
              className="w-full rounded-xl bg-[#060913] border border-white/15 px-3 py-2 text-xs text-[#F8FAFC]"
            />

            <PulseButton type="submit" variant="primary" size="sm">
              Publish Announcement
            </PulseButton>
          </form>
        </GlassCard>

        <GlassCard interactive={false} className="lg:col-span-7 p-5 space-y-3">
          <h3 className="font-display text-base font-bold text-[#F8FAFC]">Recent Announcements</h3>
          {announcements.length === 0 ? (
            <p className="text-xs text-[#94A3B8]">No announcements published yet.</p>
          ) : (
            <ul className="space-y-2.5 max-h-72 overflow-y-auto">
              {announcements.map((a) => (
                <li key={a.id} className="rounded-xl bg-white/[0.04] border border-white/10 p-3 space-y-1">
                  <div className="flex justify-between text-[11px] font-mono-telemetry">
                    <span className="uppercase text-[#00F0FF]">{a.severity}</span>
                    <span className="text-[#94A3B8]">{new Date(a.created_at).toLocaleString()}</span>
                  </div>
                  <p className="text-sm font-semibold text-[#F8FAFC]">{a.title}</p>
                  <p className="text-xs text-[#94A3B8]">{a.message}</p>
                </li>
              ))}
            </ul>
          )}
        </GlassCard>
      </div>
    </div>
  );
}
