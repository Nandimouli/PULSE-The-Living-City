import { Flag, Users } from 'lucide-react';
import { COMMUNITY_MISSIONS } from '../../utils/demoData';
import { GlassCard } from '../common/GlassCard';
import { SectionHeading } from '../common/SectionHeading';

export function MissionsSection() {
  return (
    <section id="missions" className="relative py-20 sm:py-28 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto">
        <SectionHeading
          eyebrow="Community Missions"
          badge="Demo Drives"
          title="Collective Neighborhood Action"
          description="Residents can rally around focused local drives—auditing coastal streetlights, checking monsoon drains, and monitoring air corridors together."
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {COMMUNITY_MISSIONS.map((mission) => (
            <GlassCard key={mission.id} tone={mission.tone} className="p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span className="inline-flex items-center gap-1.5 font-mono-telemetry text-xs text-[#10B981]">
                    <Flag className="w-3.5 h-3.5" aria-hidden="true" />
                    {mission.rewardTag}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs text-[#94A3B8]">
                    <Users className="w-3.5 h-3.5 text-[#00F0FF]" aria-hidden="true" />
                    {mission.participants} joined (Demo)
                  </span>
                </div>

                <h3 className="font-display text-lg font-bold text-[#F8FAFC]">{mission.title}</h3>
                <p className="mt-1.5 text-xs font-mono-telemetry text-[#94A3B8]">
                  {mission.neighborhood}
                </p>
              </div>

              <div className="mt-6">
                <div className="flex items-center justify-between text-xs font-mono-telemetry mb-2">
                  <span className="text-[#94A3B8]">Demo Progress</span>
                  <span className="text-[#00F0FF]">{mission.progress}%</span>
                </div>
                <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#00F0FF] to-[#10B981]"
                    style={{ width: `${mission.progress}%` }}
                  />
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      </div>
    </section>
  );
}
