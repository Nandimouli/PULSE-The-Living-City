import { useReducedMotion } from 'framer-motion';

export type OrbState = 'idle' | 'listening' | 'processing' | 'responding';

interface HolographicOrbProps {
  state: OrbState;
  size?: 'sm' | 'md';
}

export function HolographicOrb({ state, size = 'md' }: HolographicOrbProps) {
  const reducedMotion = Boolean(useReducedMotion());
  const dims = size === 'sm' ? 'w-9 h-9' : 'w-12 h-12';
  const coreDims = size === 'sm' ? 'w-5 h-5' : 'w-6 h-6';

  const ringColor =
    state === 'processing'
      ? '#8B5CF6'
      : state === 'responding'
        ? '#10B981'
        : '#00F0FF';

  return (
    <div
      className={`relative ${dims} flex items-center justify-center shrink-0`}
      aria-hidden="true"
    >
      {/* Outer Glow */}
      <span
        className={`absolute inset-0 rounded-full blur-md opacity-45 transition-colors duration-300 ${
          !reducedMotion && state !== 'idle' ? 'animate-pulse' : ''
        }`}
        style={{ background: `radial-gradient(circle, ${ringColor}, #8B5CF6 70%, transparent)` }}
      />

      {/* Rotating Holographic Ring */}
      <span
        className={`absolute inset-0.5 rounded-full border border-dashed transition-colors duration-300 ${
          !reducedMotion && state === 'processing'
            ? 'animate-spin'
            : !reducedMotion && state === 'listening'
              ? 'animate-ping opacity-60'
              : ''
        }`}
        style={{
          borderColor: ringColor,
          animationDuration: state === 'processing' ? '1.4s' : '2.4s',
        }}
      />

      {/* Inner Core */}
      <span
        className={`relative ${coreDims} rounded-full border border-white/40 shadow-inner transition-all duration-300`}
        style={{
          background:
            state === 'responding'
              ? 'radial-gradient(circle at 30% 30%, #A7F3D0, #10B981 55%, #064E3B)'
              : state === 'processing'
                ? 'radial-gradient(circle at 30% 30%, #DDD6FE, #8B5CF6 55%, #3B0764)'
                : 'radial-gradient(circle at 30% 30%, #CFFAFE, #00F0FF 55%, #083344)',
          boxShadow: `0 0 14px ${ringColor}`,
        }}
      />
    </div>
  );
}
