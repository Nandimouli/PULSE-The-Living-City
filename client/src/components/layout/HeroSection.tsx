import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ArrowDown, Box, Camera, Compass, PlayCircle, Sparkles } from 'lucide-react';
import { PulseButton } from '../common/PulseButton';
import { PulseBackdrop } from '../three/PulseBackdrop';

interface HeroSectionProps {
  onStartTour?: () => void;
  onOpenReport?: () => void;
  onOpenPilotDemo?: () => void;
  onOpenDigitalTwin?: () => void;
}

export function HeroSection({
  onStartTour,
  onOpenReport,
  onOpenPilotDemo,
  onOpenDigitalTwin,
}: HeroSectionProps) {
  const heroRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !heroRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.hero-stagger', {
        y: 24,
        opacity: 0,
        duration: 0.75,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    }, heroRef);

    return () => ctx.revert();
  }, []);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      id="discover"
      ref={heroRef}
      className="relative min-h-screen flex flex-col justify-center items-center px-4 sm:px-6 pt-28 pb-16 overflow-hidden"
    >
      <PulseBackdrop />

      <div className="relative z-10 max-w-4xl mx-auto text-center">
        {/* Pilot Launch 1.0 Badge */}
        <div className="hero-stagger inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full glass-surface mb-6">
          <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse" aria-hidden="true" />
          <span className="font-mono-telemetry text-xs tracking-[0.14em] uppercase text-[#00F0FF]">
            Pilot Launch 1.0 · Visakhapatnam, India
          </span>
        </div>

        {/* Main Headline */}
        <h1 className="hero-stagger font-display text-4xl sm:text-6xl lg:text-[4.5rem] font-bold tracking-[-0.03em] leading-[1.06] text-[#F8FAFC]">
          Every City Has a{' '}
          <span className="bg-gradient-to-r from-[#00F0FF] via-[#8B5CF6] to-[#10B981] bg-clip-text text-transparent">
            Heartbeat.
          </span>
        </h1>

        <p className="hero-stagger mt-4 font-display text-lg sm:text-xl text-[#00F0FF] tracking-wide">
          See it. Feel it. Change it.
        </p>

        {/* Supporting Description */}
        <p className="hero-stagger mt-5 max-w-2xl mx-auto text-base sm:text-lg text-[#94A3B8] leading-relaxed">
          One City. One Pulse. Infinite Possibilities. Explore Visakhapatnam through an interactive
          2D/3D civic intelligence platform with real-time reporting, neighborhood insights, and
          transparent moderation.
        </p>

        {/* Primary Action Buttons */}
        <div className="hero-stagger mt-9 flex flex-wrap items-center justify-center gap-3">
          <PulseButton
            variant="primary"
            size="lg"
            onClick={() => scrollToSection('live-city')}
          >
            <Compass className="w-5 h-5" aria-hidden="true" />
            <span>Explore Live Map</span>
          </PulseButton>

          {onOpenDigitalTwin && (
            <PulseButton variant="secondary" size="lg" onClick={onOpenDigitalTwin}>
              <Box className="w-4 h-4 text-[#00F0FF]" aria-hidden="true" />
              <span>3D Digital Twin</span>
            </PulseButton>
          )}

          {onStartTour && (
            <PulseButton variant="secondary" size="lg" onClick={onStartTour}>
              <PlayCircle className="w-5 h-5 text-[#00F0FF]" aria-hidden="true" />
              <span>Start Guided Tour</span>
            </PulseButton>
          )}

          {onOpenReport && (
            <PulseButton variant="secondary" size="lg" onClick={onOpenReport}>
              <Camera className="w-4 h-4 text-[#8B5CF6]" aria-hidden="true" />
              <span>Report an Issue</span>
            </PulseButton>
          )}

          {onOpenPilotDemo && (
            <PulseButton variant="ghost" size="lg" onClick={onOpenPilotDemo}>
              <Sparkles className="w-4 h-4 text-[#10B981]" aria-hidden="true" />
              <span>Pilot Demo</span>
            </PulseButton>
          )}
        </div>
      </div>

      {/* Scroll Indicator */}
      <button
        type="button"
        onClick={() => scrollToSection('heartbeat')}
        aria-label="Scroll to Live City Heartbeat"
        className="hero-stagger relative z-10 mt-14 inline-flex flex-col items-center gap-2 text-xs font-mono-telemetry uppercase tracking-[0.2em] text-[#94A3B8] hover:text-[#00F0FF] transition-colors cursor-pointer"
      >
        <span>Enter Living City</span>
        <ArrowDown className="w-4 h-4 animate-bounce" aria-hidden="true" />
      </button>
    </section>
  );
}
