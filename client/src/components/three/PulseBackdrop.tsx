import { useReducedMotion } from 'framer-motion';

export function PulseBackdrop() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
      {/* Subtle radial atmospheric glows */}
      <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[780px] h-[520px] rounded-full bg-[#00F0FF]/[0.09] blur-[140px]" />
      <div className="absolute bottom-0 right-1/4 w-[520px] h-[420px] rounded-full bg-[#8B5CF6]/[0.1] blur-[140px]" />
      <div className="absolute top-1/3 -left-24 w-[380px] h-[380px] rounded-full bg-[#10B981]/[0.06] blur-[120px]" />

      {/* City grid overlay */}
      <div className="absolute inset-0 pulse-grid-bg opacity-80 [mask-image:radial-gradient(ellipse_at_center,black_35%,transparent_80%)]" />

      {/* Animated SVG City Heartbeat & Pulse Rings */}
      <svg
        className="absolute inset-0 w-full h-full opacity-45"
        viewBox="0 0 1440 800"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
      >
        <defs>
          <linearGradient id="pulseLine" x1="0" y1="0" x2="1440" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#00F0FF" stopOpacity="0" />
            <stop offset="30%" stopColor="#00F0FF" stopOpacity="0.65" />
            <stop offset="60%" stopColor="#8B5CF6" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Concentric City Radar Rings */}
        <circle cx="720" cy="400" r="180" stroke="rgba(0,240,255,0.12)" strokeWidth="1" />
        <circle cx="720" cy="400" r="310" stroke="rgba(139,92,246,0.10)" strokeWidth="1" strokeDasharray="6 8" />
        <circle cx="720" cy="400" r="460" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />

        {/* Urban Heartbeat Waveform */}
        <path
          d="M0 440 H360 L410 440 L440 380 L475 495 L515 330 L555 470 L585 440 H860 L895 440 L925 395 L955 480 L990 360 L1025 455 L1055 440 H1440"
          stroke="url(#pulseLine)"
          strokeWidth="2"
          className={shouldReduceMotion ? '' : 'animate-pulse'}
        />

        {/* Subtle Node Markers */}
        <circle cx="515" cy="330" r="4" fill="#00F0FF" />
        <circle cx="990" cy="360" r="4" fill="#8B5CF6" />
        <circle cx="720" cy="400" r="3.5" fill="#10B981" />
      </svg>
    </div>
  );
}
