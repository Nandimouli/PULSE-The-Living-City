import { Activity, AlertTriangle, CloudSun, Users, Wind } from 'lucide-react';
import type { AccentTone, IntelligenceMetric } from '../../types/pulse';
import { GlassCard } from '../common/GlassCard';

interface IntelligenceCardProps {
  metric: IntelligenceMetric;
}

const iconMap = {
  activity: Activity,
  cloud: CloudSun,
  wind: Wind,
  alert: AlertTriangle,
  users: Users,
};

const toneStyles: Record<AccentTone, { icon: string; badge: string }> = {
  cyan: {
    icon: 'text-[#00F0FF] bg-[#00F0FF]/10 border-[#00F0FF]/25',
    badge: 'text-[#00F0FF]',
  },
  violet: {
    icon: 'text-[#8B5CF6] bg-[#8B5CF6]/10 border-[#8B5CF6]/25',
    badge: 'text-[#C4B5FD]',
  },
  green: {
    icon: 'text-[#10B981] bg-[#10B981]/10 border-[#10B981]/25',
    badge: 'text-[#10B981]',
  },
  coral: {
    icon: 'text-[#FF4D6D] bg-[#FF4D6D]/10 border-[#FF4D6D]/25',
    badge: 'text-[#FF4D6D]',
  },
  amber: {
    icon: 'text-[#F59E0B] bg-[#F59E0B]/10 border-[#F59E0B]/25',
    badge: 'text-[#F59E0B]',
  },
};

export function IntelligenceCard({ metric }: IntelligenceCardProps) {
  const Icon = iconMap[metric.iconName];
  const style = toneStyles[metric.tone];

  return (
    <GlassCard tone={metric.tone} className="p-6 h-full flex flex-col justify-between">
      <div className="flex items-start justify-between gap-3">
        <div className={`w-11 h-11 rounded-2xl border flex items-center justify-center ${style.icon}`}>
          <Icon className="w-5 h-5" aria-hidden="true" />
        </div>
        <span className="font-mono-telemetry text-[11px] uppercase tracking-wider px-2.5 py-1 rounded-full bg-white/[0.05] text-[#94A3B8]">
          Demo Data
        </span>
      </div>

      <div className="mt-5">
        <p className="text-sm font-medium text-[#94A3B8]">{metric.title}</p>
        <div className="mt-1.5 flex items-baseline gap-2">
          <span className="font-display text-3xl sm:text-4xl font-bold text-[#F8FAFC]">
            {metric.value}
          </span>
          {metric.unit && (
            <span className="font-mono-telemetry text-xs text-[#94A3B8]">{metric.unit}</span>
          )}
        </div>
        <p className="mt-2 text-xs sm:text-sm text-[#94A3B8]">{metric.subtitle}</p>
      </div>

      <div className="mt-5 pt-3.5 border-t border-white/10">
        <span className={`font-mono-telemetry text-xs ${style.badge}`}>{metric.trend}</span>
      </div>
    </GlassCard>
  );
}
