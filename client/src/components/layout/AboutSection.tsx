import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Eye, HeartHandshake, Radio } from 'lucide-react';
import { GlassCard } from '../common/GlassCard';
import { SectionHeading } from '../common/SectionHeading';

gsap.registerPlugin(ScrollTrigger);

const STORY_PILLARS = [
  {
    id: 'see',
    step: '01 · See It',
    title: 'Spatial Civic Clarity',
    description:
      'Replace buried text portals with an intuitive, spatial view of Visakhapatnam—from coastal corridors to residential sectors.',
    icon: Eye,
    tone: 'cyan' as const,
    accentClass: 'text-[#00F0FF] bg-[#00F0FF]/10 border-[#00F0FF]/25',
  },
  {
    id: 'feel',
    step: '02 · Feel It',
    title: 'A Living Urban Pulse',
    description:
      'Understand neighborhood health, weather context, and community sentiment through calm, human-centered telemetry.',
    icon: Radio,
    tone: 'violet' as const,
    accentClass: 'text-[#8B5CF6] bg-[#8B5CF6]/10 border-[#8B5CF6]/25',
  },
  {
    id: 'change',
    step: '03 · Change It',
    title: 'Collaborative Action',
    description:
      'Empower residents to document issues with photo evidence, validate neighborhood priorities, and track transparent progress.',
    icon: HeartHandshake,
    tone: 'green' as const,
    accentClass: 'text-[#10B981] bg-[#10B981]/10 border-[#10B981]/25',
  },
];

export function AboutSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.about-card', {
        y: 28,
        opacity: 0,
        duration: 0.7,
        stagger: 0.14,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 78%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section id="about-pulse" ref={sectionRef} className="relative py-20 sm:py-28 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto">
        <SectionHeading
          eyebrow="About PULSE"
          title="Connecting Citizens With the Living Rhythm of Their City"
          description="Cities are not static maps—they breathe, shift, and respond to the people who live in them. PULSE turns everyday observations into shared civic intelligence for Visakhapatnam."
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {STORY_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div key={pillar.id} className="about-card h-full">
                <GlassCard tone={pillar.tone} className="p-7 h-full flex flex-col">
                  <div className="flex items-center justify-between mb-5">
                    <div
                      className={`w-12 h-12 rounded-2xl border flex items-center justify-center ${pillar.accentClass}`}
                    >
                      <Icon className="w-6 h-6" aria-hidden="true" />
                    </div>
                    <span className="font-mono-telemetry text-xs uppercase tracking-widest text-[#94A3B8]">
                      {pillar.step}
                    </span>
                  </div>
                  <h3 className="font-display text-xl font-semibold text-[#F8FAFC]">{pillar.title}</h3>
                  <p className="mt-3 text-sm sm:text-base text-[#94A3B8] leading-relaxed flex-1">
                    {pillar.description}
                  </p>
                </GlassCard>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
