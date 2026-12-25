import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Compass, SkipForward } from 'lucide-react';

interface TwinLoadingOverlayProps {
  visible: boolean;
  onComplete: () => void;
}

const BOOT_STEPS = [
  'CALIBRATING VISAKHAPATNAM COORDINATES (17.7215° N, 83.2985° E)',
  'GENERATING COASTAL TOPOLOGY & ROAD NETWORK',
  'SYNCING PILOT CORRIDORS & LIVE CIVIC TELEMETRY',
  'INITIALIZING 3D DIGITAL TWIN INTERFACE',
];

export function TwinLoadingOverlay({ visible, onComplete }: TwinLoadingOverlayProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!visible) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      const t = window.setTimeout(onComplete, 250);
      return () => window.clearTimeout(t);
    }

    const interval = window.setInterval(() => {
      setProgress((prev) => {
        const next = Math.min(100, prev + 8);
        setStepIndex(Math.min(BOOT_STEPS.length - 1, Math.floor((next / 100) * BOOT_STEPS.length)));
        if (next >= 100) {
          window.clearInterval(interval);
          window.setTimeout(onComplete, 220);
        }
        return next;
      });
    }, 85);

    return () => window.clearInterval(interval);
  }, [visible, onComplete]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="fixed inset-0 z-[70] bg-[#040711] flex flex-col items-center justify-center px-6 overflow-hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Initializing Visakhapatnam Digital Twin"
        >
          {/* Subtle Midnight Grid */}
          <div
            className="absolute inset-0 opacity-20 pointer-events-none"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(0,240,255,0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,240,255,0.14) 1px, transparent 1px)',
              backgroundSize: '42px 42px',
            }}
          />

          {/* Radial Glow */}
          <div
            className="absolute w-[420px] h-[420px] rounded-full blur-[120px] opacity-25 pointer-events-none"
            style={{ background: 'radial-gradient(circle, #00F0FF 0%, #8B5CF6 55%, transparent 75%)' }}
          />

          <div className="relative z-10 flex flex-col items-center text-center max-w-lg w-full">
            {/* Animated Radar Rings */}
            <div className="relative w-28 h-28 flex items-center justify-center mb-7">
              <span className="absolute inset-0 rounded-full border border-[#00F0FF]/40 animate-ping" />
              <span className="absolute inset-2 rounded-full border border-[#8B5CF6]/50 animate-spin" style={{ animationDuration: '6s' }} />
              <span className="absolute inset-5 rounded-full border border-dashed border-[#10B981]/50 animate-spin" style={{ animationDuration: '4s', animationDirection: 'reverse' }} />
              <div className="w-12 h-12 rounded-full bg-[#00F0FF]/15 border border-[#00F0FF]/60 flex items-center justify-center shadow-[0_0_25px_rgba(0,240,255,0.4)]">
                <Compass className="w-6 h-6 text-[#00F0FF]" aria-hidden="true" />
              </div>
            </div>

            <p className="font-mono-telemetry text-[11px] uppercase tracking-[0.28em] text-[#00F0FF]">
              PULSE // LIVE CITY DIGITAL TWIN
            </p>
            <h1 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F8FAFC]">
              Visakhapatnam Spatial Twin
            </h1>

            <p className="mt-3 font-mono-telemetry text-xs text-[#94A3B8] min-h-[20px]">
              {BOOT_STEPS[stepIndex]}
            </p>

            {/* Progress Bar */}
            <div className="mt-5 w-full max-w-xs h-1.5 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#00F0FF] via-[#8B5CF6] to-[#10B981] transition-all duration-100"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="mt-2 font-mono-telemetry text-[11px] text-[#64748B]">
              {progress}% COMPLETE
            </p>

            <button
              type="button"
              onClick={onComplete}
              className="mt-6 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/[0.06] border border-white/15 text-xs font-mono-telemetry text-[#94A3B8] hover:text-[#F8FAFC] hover:border-[#00F0FF]/45 transition-colors cursor-pointer"
            >
              <SkipForward className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Skip Boot</span>
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
