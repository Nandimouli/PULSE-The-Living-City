import { useState } from 'react';
import { MapPin, Search } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useReportTracking } from '../../hooks/useReportTracking';
import { ISSUE_CATEGORY_META } from '../../utils/geoDemoData';
import { GlassCard } from '../common/GlassCard';
import { PulseButton } from '../common/PulseButton';
import { ConfirmationButton } from './ConfirmationButton';
import { FollowButton } from './FollowButton';
import { ReportTimeline } from './ReportTimeline';

interface ReportTrackerProps {
  onRequireAuth?: () => void;
}

export function ReportTracker({ onRequireAuth }: ReportTrackerProps) {
  const [codeInput, setCodeInput] = useState('');
  const { user } = useAuth();
  const { report, loading, error, track } = useReportTracking();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    track(codeInput);
  };

  return (
    <GlassCard interactive={false} className="p-6 sm:p-7 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="font-mono-telemetry text-[11px] uppercase tracking-wider text-[#00F0FF]">
            Report Tracker
          </span>
          <h3 className="mt-1 font-display text-xl font-bold text-[#F8FAFC]">
            Track Civic Report by Code
          </h3>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search
            className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            value={codeInput}
            onChange={(e) => setCodeInput(e.target.value)}
            placeholder="Enter tracking code (e.g., PULSE-20261219-A1B2C3)"
            aria-label="Report tracking code"
            className="w-full rounded-xl bg-[#060913]/80 border border-white/15 pl-10 pr-4 py-2.5 font-mono-telemetry text-xs sm:text-sm text-[#F8FAFC] placeholder:text-[#94A3B8]/60 focus:border-[#00F0FF] focus:outline-none"
          />
        </div>
        <PulseButton type="submit" variant="primary" size="sm" disabled={loading || !codeInput.trim()}>
          {loading ? 'Searching...' : 'Track Status'}
        </PulseButton>
      </form>

      {error && (
        <p role="alert" className="text-xs text-[#FF4D6D]">
          {error}
        </p>
      )}

      {report && (
        <div className="pt-4 border-t border-white/10 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span className="font-mono-telemetry text-xs text-[#00F0FF]">
                {report.report_code}
              </span>
              <h4 className="mt-1 font-display text-lg font-bold text-[#F8FAFC]">{report.title}</h4>
              <p className="mt-1 text-xs text-[#94A3B8] inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#8B5CF6]" aria-hidden="true" />
                {report.neighborhood_name ?? `${report.latitude.toFixed(4)}, ${report.longitude.toFixed(4)}`}
                <span>·</span>
                <span>{ISSUE_CATEGORY_META[report.category]?.label ?? report.category}</span>
              </p>
            </div>

            <div className="flex items-center gap-2">
              <ConfirmationButton
                reportId={report.id}
                initialCount={report.confirmation_count ?? 0}
                authenticated={Boolean(user)}
                onRequireAuth={onRequireAuth}
              />
              <FollowButton
                reportId={report.id}
                authenticated={Boolean(user)}
                onRequireAuth={onRequireAuth}
              />
            </div>
          </div>

          <ReportTimeline currentStatus={report.status} />

          {Array.isArray(report.events) && report.events.length > 0 && (
            <div className="space-y-2">
              <span className="font-mono-telemetry text-[11px] uppercase tracking-wider text-[#94A3B8]">
                Status History
              </span>
              <ul className="space-y-1.5">
                {report.events.map((ev) => (
                  <li
                    key={ev.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white/[0.03] px-3 py-2 text-xs"
                  >
                    <span className="text-[#F8FAFC]">
                      <strong className="text-[#00F0FF]">{ev.new_status}</strong> —{' '}
                      {ev.event_description}
                    </span>
                    <span className="font-mono-telemetry text-[11px] text-[#94A3B8]">
                      {new Date(ev.created_at).toLocaleString()}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </GlassCard>
  );
}
