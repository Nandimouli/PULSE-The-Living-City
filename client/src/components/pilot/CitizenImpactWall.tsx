import { Award, CheckCircle2, Shield } from 'lucide-react';
import { GlassCard } from '../common/GlassCard';
import { PulseButton } from '../common/PulseButton';
import { SectionHeading } from '../common/SectionHeading';

interface CitizenImpactWallProps {
  onOpenPassport: () => void;
  onStartTour: () => void;
}

const IMPACT_BADGES = [
  { name: 'First Report', desc: 'Submit 1 valid civic issue' },
  { name: 'Community Observer', desc: 'Confirm 3 public reports' },
  { name: 'Civic Contributor', desc: '3 verified civic submissions' },
  { name: 'Neighborhood Helper', desc: '5+ community interactions' },
  { name: 'Resolution Contributor', desc: 'Track an issue to resolution' },
];

export function CitizenImpactWall({ onOpenPassport, onStartTour }: CitizenImpactWallProps) {
  return (
    <section id="impact-wall" className="relative py-20 sm:py-24 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto space-y-8">
        <SectionHeading
          eyebrow="Citizen Impact Showcase"
          title="Every Verified Action Strengthens the City"
          description="Citizens earn private Impact Passport badges for verified reports, confirmations, and constructive community collaboration—never exposing private personal details."
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {IMPACT_BADGES.map((b) => (
            <GlassCard key={b.name} className="p-5 text-center space-y-2.5">
              <div className="w-10 h-10 mx-auto rounded-2xl bg-[#10B981]/15 border border-[#10B981]/30 flex items-center justify-center">
                <Award className="w-5 h-5 text-[#10B981]" aria-hidden="true" />
              </div>
              <h3 className="font-display text-sm font-bold text-[#F8FAFC]">{b.name}</h3>
              <p className="text-xs text-[#94A3B8]">{b.desc}</p>
            </GlassCard>
          ))}
        </div>

        {/* Join the Living City CTA */}
        <GlassCard interactive={false} className="p-7 sm:p-10 text-center space-y-5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#00F0FF]/10 border border-[#00F0FF]/25 text-xs font-mono-telemetry text-[#00F0FF]">
            <Shield className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Join the Living City · Visakhapatnam Pilot 1.0</span>
          </div>
          <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#F8FAFC]">
            One City. One Pulse. Infinite Possibilities.
          </h3>
          <p className="max-w-2xl mx-auto text-sm sm:text-base text-[#94A3B8]">
            Explore the guided tour for judges and first-time visitors, or open your private
            Citizen Impact Passport.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-1">
            <PulseButton variant="primary" size="md" onClick={onStartTour}>
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              <span>Start Guided Tour</span>
            </PulseButton>
            <PulseButton variant="secondary" size="md" onClick={onOpenPassport}>
              <span>Open Impact Passport</span>
            </PulseButton>
          </div>
        </GlassCard>
      </div>
    </section>
  );
}
