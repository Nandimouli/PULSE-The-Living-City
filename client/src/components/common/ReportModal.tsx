import { useEffect } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';
import { SnapReportForm } from '../reports/SnapReportForm';

interface ReportModalProps {
  open: boolean;
  onClose: () => void;
  onRequireAuth?: () => void;
  onSubmitted?: (trackingCode: string) => void;
}

export function ReportModal({ open, onClose, onRequireAuth, onSubmitted }: ReportModalProps) {
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-[#060913]/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Snap and Report Civic Issue"
        >
          <motion.div
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 12 }}
            animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.22 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-surface w-full max-w-lg rounded-3xl p-6 sm:p-7 border border-white/15 shadow-2xl my-8"
          >
            <div className="flex items-start justify-between mb-4">
              <div>
                <span className="font-mono-telemetry text-[11px] uppercase tracking-widest text-[#00F0FF]">
                  Snap &amp; Report · Visakhapatnam
                </span>
                <h3 className="mt-1 font-display text-xl font-bold text-[#F8FAFC]">
                  Submit Civic Issue
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close report modal"
                className="w-10 h-10 rounded-full bg-white/[0.06] flex items-center justify-center text-[#94A3B8] hover:text-[#F8FAFC] cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <SnapReportForm
              onCancel={onClose}
              onRequireAuth={() => {
                onClose();
                onRequireAuth?.();
              }}
              onSuccess={(code) => onSubmitted?.(code)}
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
