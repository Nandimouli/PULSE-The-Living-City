import { AlertTriangle, CheckCircle2, Circle, CopyX } from 'lucide-react';

const WORKFLOW_STEPS = [
  'Submitted',
  'Under Review',
  'Verified',
  'Assigned',
  'In Progress',
  'Resolved',
] as const;

interface ReportTimelineProps {
  currentStatus: string;
}

export function ReportTimeline({ currentStatus }: ReportTimelineProps) {
  if (currentStatus === 'Rejected' || currentStatus === 'Duplicate') {
    return (
      <div className="rounded-2xl bg-[#FF4D6D]/10 border border-[#FF4D6D]/35 p-4 flex items-center gap-3">
        {currentStatus === 'Rejected' ? (
          <AlertTriangle className="w-5 h-5 text-[#FF4D6D] shrink-0" aria-hidden="true" />
        ) : (
          <CopyX className="w-5 h-5 text-[#F59E0B] shrink-0" aria-hidden="true" />
        )}
        <div>
          <p className="font-display text-sm font-semibold text-[#F8FAFC]">
            Outcome: {currentStatus}
          </p>
          <p className="text-xs text-[#94A3B8]">
            {currentStatus === 'Rejected'
              ? 'This submission was closed during moderation review.'
              : 'This submission was linked as a duplicate of an existing civic report.'}
          </p>
        </div>
      </div>
    );
  }

  const activeIdx = WORKFLOW_STEPS.indexOf(currentStatus as (typeof WORKFLOW_STEPS)[number]);

  return (
    <ol className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5" aria-label="Report status timeline">
      {WORKFLOW_STEPS.map((step, idx) => {
        const completed = activeIdx >= idx;
        const isCurrent = activeIdx === idx;
        return (
          <li
            key={step}
            className={`rounded-xl p-3 border text-center transition-colors ${
              isCurrent
                ? 'bg-[#00F0FF]/15 border-[#00F0FF]/50 text-[#F8FAFC]'
                : completed
                  ? 'bg-[#10B981]/10 border-[#10B981]/35 text-[#F8FAFC]'
                  : 'bg-white/[0.03] border-white/10 text-[#94A3B8]'
            }`}
          >
            <div className="flex justify-center mb-1.5">
              {completed ? (
                <CheckCircle2
                  className={`w-4 h-4 ${isCurrent ? 'text-[#00F0FF]' : 'text-[#10B981]'}`}
                  aria-hidden="true"
                />
              ) : (
                <Circle className="w-4 h-4 text-[#94A3B8]/50" aria-hidden="true" />
              )}
            </div>
            <span className="font-mono-telemetry text-[11px] block">{step}</span>
          </li>
        );
      })}
    </ol>
  );
}
