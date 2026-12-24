import { useEffect } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { MapPin, X } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useReportDetails } from '../../hooks/useReportDetails';
import { ISSUE_CATEGORY_META } from '../../utils/geoDemoData';
import { ConfirmationButton } from './ConfirmationButton';
import { FollowButton } from './FollowButton';
import { ReportComments } from './ReportComments';
import { ReportTimeline } from './ReportTimeline';

interface ReportDetailsModalProps {
  reportId: string | null;
  onClose: () => void;
  onRequireAuth?: () => void;
}

export function ReportDetailsModal({
  reportId,
  onClose,
  onRequireAuth,
}: ReportDetailsModalProps) {
  const shouldReduceMotion = useReducedMotion();
  const { user } = useAuth();
  const { report, loading, error } = useReportDetails(reportId);

  useEffect(() => {
    if (!reportId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [reportId, onClose]);

  return (
    <AnimatePresence>
      {reportId && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-[#060913]/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Civic Report Details"
        >
          <motion.div
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 12 }}
            animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.22 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-surface w-full max-w-2xl rounded-3xl p-6 sm:p-7 border border-white/15 shadow-2xl my-8 space-y-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="font-mono-telemetry text-xs text-[#00F0FF]">
                  {report?.report_code ?? 'Loading...'}
                </span>
                <h3 className="mt-1 font-display text-xl font-bold text-[#F8FAFC]">
                  {report?.title ?? 'Civic Report Details'}
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close report details"
                className="w-10 h-10 rounded-full bg-white/[0.06] flex items-center justify-center text-[#94A3B8] hover:text-[#F8FAFC] cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {loading && <p className="text-sm text-[#94A3B8]">Loading report details...</p>}
            {error && <p className="text-sm text-[#FF4D6D]">{error}</p>}

            {report && (
              <>
                <div className="flex flex-wrap items-center gap-3 text-xs text-[#94A3B8]">
                  <span className="px-2.5 py-1 rounded-full bg-white/[0.06] text-[#F8FAFC]">
                    {ISSUE_CATEGORY_META[report.category]?.label ?? report.category}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#00F0FF]" aria-hidden="true" />
                    {report.neighborhood_name ?? `${report.latitude.toFixed(4)}, ${report.longitude.toFixed(4)}`}
                  </span>
                  <span className="font-mono-telemetry">
                    Submitted {new Date(report.created_at).toLocaleDateString()}
                  </span>
                </div>

                <p className="text-sm text-[#94A3B8] leading-relaxed">{report.description}</p>

                <ReportTimeline currentStatus={report.status} />

                <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-white/10">
                  <ConfirmationButton
                    reportId={report.id}
                    initialCount={report.confirmation_count ?? 0}
                    authenticated={Boolean(user)}
                    onRequireAuth={() => {
                      onClose();
                      onRequireAuth?.();
                    }}
                  />
                  <FollowButton
                    reportId={report.id}
                    authenticated={Boolean(user)}
                    onRequireAuth={() => {
                      onClose();
                      onRequireAuth?.();
                    }}
                  />
                </div>

                <div className="pt-3 border-t border-white/10">
                  <ReportComments
                    reportId={report.id}
                    currentUserId={user?.id ?? null}
                    onRequireAuth={() => {
                      onClose();
                      onRequireAuth?.();
                    }}
                  />
                </div>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
