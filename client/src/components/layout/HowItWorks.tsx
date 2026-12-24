import { Camera, CheckCircle2, Compass, Radio } from 'lucide-react';
import { GlassCard } from '../common/GlassCard';
import { SectionHeading } from '../common/SectionHeading';

const STEPS = [
  {
    step: '01',
    title: 'Explore the City',
    description:
      'Open the Visakhapatnam spatial explorer to inspect neighborhood health, weather context, and active civic hotspots.',
    icon: Compass,
  },
  {
    step: '02',
    title: 'Snap & Pin an Issue',
    description:
      'Capture photo evidence, confirm coordinates, and check for nearby duplicate reports within 100 meters.',
    icon: Camera,
  },
  {
    step: '03',
    title: 'Community Pulse & Triage',
    description:
      'Neighbors upvote priority issues while moderators verify evidence and update status transparently.',
    icon: Radio,
  },
  {
    step: '04',
    title: 'Track Resolution',
    description:
      'Watch city metrics and corridor health respond as verified issues move from in-progress to resolved.',
    icon: CheckCircle2,
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="relative py-20 sm:py-28 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto">
        <SectionHeading
          eyebrow="How It Works"
          title="From Citizen Observation to Collective Clarity"
          description="A streamlined four-step loop designed for speed, transparency, and real-world civic accountability."
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <GlassCard key={item.step} className="p-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div className="w-11 h-11 rounded-2xl bg-[#00F0FF]/10 border border-[#00F0FF]/25 flex items-center justify-center">
                      <Icon className="w-5 h-5 text-[#00F0FF]" aria-hidden="true" />
                    </div>
                    <span className="font-display text-2xl font-bold text-white/15">{item.step}</span>
                  </div>
                  <h3 className="font-display text-lg font-semibold text-[#F8FAFC]">{item.title}</h3>
                  <p className="mt-2.5 text-sm text-[#94A3B8] leading-relaxed">{item.description}</p>
                </div>
              </GlassCard>
            );
          })}
        </div>
      </div>
    </section>
  );
}
