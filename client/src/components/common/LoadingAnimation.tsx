import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

interface LoadingAnimationProps {
  visible: boolean;
}

export function LoadingAnimation({ visible }: LoadingAnimationProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: shouldReduceMotion ? 0.05 : 0.45, ease: 'easeOut' }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#060913]"
          role="status"
          aria-label="Loading PULSE"
        >
          <div className="relative flex items-center justify-center">
            {!shouldReduceMotion && (
              <motion.span
                animate={{ scale: [1, 1.8, 1], opacity: [0.6, 0, 0.6] }}
                transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute w-16 h-16 rounded-full border border-[#00F0FF]/50"
              />
            )}
            <div className="w-12 h-12 rounded-full bg-[#0D1326] border border-[#00F0FF]/50 flex items-center justify-center shadow-[0_0_28px_rgba(0,240,255,0.28)]">
              <span className="w-3 h-3 rounded-full bg-[#00F0FF]" />
            </div>
          </div>
          <p className="mt-5 font-display text-sm tracking-[0.28em] uppercase text-[#00F0FF]">
            PULSE
          </p>
          <p className="mt-1 font-mono-telemetry text-xs text-[#94A3B8]">
            Initializing Visakhapatnam Preview...
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
