import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, SkipForward } from 'lucide-react';
import { PulseButton } from '../common/PulseButton';

interface PilotIntroOverlayProps {
  visible: boolean;
  onDismiss: () => void;
}

export function PilotIntroOverlay({ visible, onDismiss }: PilotIntroOverlayProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: shouldReduceMotion ? 0.05 : 0.5, ease: 'easeOut' }}
          className="fixed inset-0 z-[90] bg-[#060913] flex flex-col items-center justify-center px-6 py-10 overflow-hidden"
          role="dialog"
          aria-modal="true"
          aria-label="PULSE Pilot Launch 1.0 Introduction"
        >
          {/* Ambient Glows */}
          <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[620px] h-[360px] rounded-full bg-[#00F0FF]/12 blur-[130px] pointer-events-none" />
          <div className="absolute bottom-0 right-1/4 w-[480px] h-[320px] rounded-full bg-[#8B5CF6]/12 blur-[130px] pointer-events-none" />

          {/* Skip Intro */}
          <button
            type="button"
            onClick={onDismiss}
            className="absolute top-5 right-5 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/[0.06] border border-white/15 text-xs font-mono-telemetry text-[#94A3B8] hover:text-[#F8FAFC] cursor-pointer"
          >
            <span>Skip Intro</span>
            <SkipForward className="w-3.5 h-3.5" aria-hidden="true" />
          </button>

          <div className="relative z-10 max-w-2xl w-full text-center space-y-5">
            {/* Pilot Launch 1.0 Badge */}
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#00F0FF]/10 border border-[#00F0FF]/30"
            >
              <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse" aria-hidden="true" />
              <span className="font-mono-telemetry text-[11px] uppercase tracking-[0.18em] text-[#00F0FF]">
                Pilot Launch 1.0 · Visakhapatnam
              </span>
            </motion.div>

            {/* Animated Heartbeat & Stylized Coastal Skyline */}
            <div className="mx-auto max-w-md pt-2">
              <svg viewBox="0 0 420 96" className="w-full h-24" fill="none" aria-hidden="true">
                {/* Stylized Skyline Silhouette */}
                <path
                  d="M10 82 H40 V62 H58 V82 H74 V48 H96 V82 H118 V56 H136 V82 H160 V36 H182 V82 H205 V50 H226 V82 H250 V32 H274 V82 H298 V54 H322 V82 H348 V44 H368 V82 H410"
                  stroke="rgba(148,163,184,0.28)"
                  strokeWidth="1.5"
                />
                {/* Glowing City Heartbeat */}
                <motion.path
                  d="M10 64 H130 L150 64 L165 40 L182 82 L202 22 L222 74 L238 64 H290 L306 48 L320 74 L335 56 L348 64 H410"
                  stroke="#00F0FF"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={shouldReduceMotion ? undefined : { pathLength: 0, opacity: 0.3 }}
                  animate={shouldReduceMotion ? undefined : { pathLength: 1, opacity: 1 }}
                  transition={{ duration: 1.4, ease: 'easeInOut' }}
                />
              </svg>
            </div>

            {/* Title & Tagline */}
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.2 }}
              className="space-y-3"
            >
              <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#F8FAFC]">
                PULSE – <span className="text-[#00F0FF]">THE LIVING CITY</span>
              </h1>
              <p className="font-display text-base sm:text-lg text-[#C4B5FD]">
                Every city has a heartbeat. See it. Feel it. Change it.
              </p>
              <p className="font-mono-telemetry text-xs uppercase tracking-[0.2em] text-[#94A3B8]">
                One City. One Pulse. Infinite Possibilities.
              </p>
            </motion.div>

            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.45 }}
              className="pt-3"
            >
              <PulseButton variant="primary" size="lg" onClick={onDismiss}>
                <span>Enter Living City</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </PulseButton>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
