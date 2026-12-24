import { Camera, Clock, Compass, Flag, Radar, Sparkles } from 'lucide-react';
import type { AccentTone, PulseFeature } from '../../types/pulse';
import { GlassCard } from '../common/GlassCard';

interface FeatureCardProps {
  feature: PulseFeature;
}

const iconMap = {
  compass: Compass,
  radar: Radar,
  camera: Camera,
  clock: Clock,
  flag: Flag,
  sparkles: Sparkles,
};

const toneStyles: Record<AccentTone, string> = {
  cyan: 'text-[#00F0FF] bg-[#00F0FF]/10 border-[#00F0FF]/25',
  violet: 'text-[#8B5CF6] bg-[#8B5CF6]/10 border-[#8B5CF6]/25',
  green: 'text-[#10B981] bg-[#10B981]/10 border-[#10B981]/25',
  coral: 'text-[#FF4D6D] bg-[#FF4D6D]/10 border-[#FF4D6D]/25',
  amber: 'text-[#F59E0B] bg-[#F59E0B]/10 border-[#F59E0B]/25',
};

export function FeatureCard({ feature }: FeatureCardProps) {
  const Icon = iconMap[feature.iconName];

  return (
    <GlassCard tone={feature.tone} className="p-6 sm:p-7 h-full flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between gap-3 mb-5">
          <div
            className={`w-12 h-12 rounded-2xl border flex items-center justify-center ${
              toneStyles[feature.tone]
            }`}
          >
            <Icon className="w-6 h-6" aria-hidden="true" />
          </div>
          <span className="font-mono-telemetry text-[11px] px-2.5 py-1 rounded-full bg-white/[0.05] text-[#94A3B8]">
            {feature.phaseTag}
          </span>
        </div>

        <p className="font-mono-telemetry text-xs uppercase tracking-wider text-[#00F0FF]">
          {feature.tagline}
        </p>
        <h3 className="mt-1.5 font-display text-xl font-bold text-[#F8FAFC]">{feature.title}</h3>
        <p className="mt-3 text-sm text-[#94A3B8] leading-relaxed">{feature.description}</p>
      </div>
    </GlassCard>
  );
}
