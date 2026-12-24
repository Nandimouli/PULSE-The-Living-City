import { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, RotateCcw } from 'lucide-react';
import { GlassCard } from '../components/common/GlassCard';
import { PulseButton } from '../components/common/PulseButton';

interface GuidedCityTourProps {
  onExit: () => void;
  onOpenPilotDemo: () => void;
}

const TOUR_STEPS = [
  {
    step: 1,
    title: 'Welcome to PULSE – THE LIVING CITY',
    summary:
      'PULSE transforms urban civic reporting and environmental awareness in Visakhapatnam into an interactive, real-time living city platform.',
    highlight: 'Pilot Launch 1.0 · Every city has a heartbeat. See it. Feel it. Change it.',
  },
  {
    step: 2,
    title: 'Explore the Interactive City Map',
    summary:
      'The 2D MapLibre GL JS explorer displays real Visakhapatnam map tiles, clustered civic markers, density heatmaps, and toggleable spatial layers.',
    highlight: 'Includes an illustrative procedural 3D City View with WebGL fallback.',
  },
  {
    step: 3,
    title: 'Select a Visakhapatnam Pilot Neighborhood',
    summary:
      'Focus on RK Beach, MVP Colony, Dwaraka Nagar, Gajuwaka, or Beach Road to inspect corridor health scores and localized activity.',
    highlight: 'Pilot exploration zones only—not official administrative boundaries.',
  },
  {
    step: 4,
    title: 'Discover Civic Issues',
    summary:
      'Filter markers by 7 civic categories (Roads, Sanitation, Water, Lighting, Traffic, Infrastructure, Environment) and 4 public statuses.',
    highlight: 'Community confirmations boost priority without duplicate filings.',
  },
  {
    step: 5,
    title: 'Submit a Sample Civic Report (Snap & Report)',
    summary:
      'Citizens attach photo evidence, use on-demand GPS or manual coordinates, and optionally invoke the AI assistant for category & duplicate checks.',
    highlight: 'New submissions start as Submitted (private) until moderator approval.',
  },
  {
    step: 6,
    title: 'Review the Report Lifecycle',
    summary:
      'Every report receives a unique tracking code (PULSE-YYYYMMDD-XXXXXX) and progresses through Submitted → Under Review → Verified → Assigned → In Progress → Resolved.',
    highlight: 'Full audit trail recorded in PostgreSQL report_events.',
  },
  {
    step: 7,
    title: 'Explore City Intelligence & Time Machine',
    summary:
      'View the experimental PULSE City Health Index, cached Open-Meteo weather & US AQI telemetry, and the Past/Present/Future Time Machine simulator.',
    highlight: 'Live, modeled, historical, and simulated data are always clearly labeled.',
  },
  {
    step: 8,
    title: 'View the Citizen Impact Passport',
    summary:
      'Authenticated citizens earn private badges (First Report, Community Observer, Civic Contributor, Neighborhood Helper, Resolution Contributor) from verified DB activity.',
    highlight: 'Private statistics are never exposed publicly without consent.',
  },
  {
    step: 9,
    title: 'Admin Command Center (Safe Demo Preview)',
    summary:
      'Authorized moderators and administrators access /admin to review pending queues, assign 8 municipal-domain departments, moderate flagged comments, and publish alerts.',
    highlight: 'Protected by server-side JWT verification and Postgres RLS—no real admin privileges granted in tour.',
  },
  {
    step: 10,
    title: 'Final City Impact Summary',
    summary:
      'One City. One Pulse. Infinite Possibilities. Ready to explore the isolated Pilot Demo Mode or return to the main Visakhapatnam experience.',
    highlight: 'Built for the MGI Creative Web Development Challenge – 01.',
  },
];

export function GuidedCityTour({ onExit, onOpenPilotDemo }: GuidedCityTourProps) {
  const [index, setIndex] = useState(0);
  const current = TOUR_STEPS[index];
  const progressPct = Math.round(((index + 1) / TOUR_STEPS.length) * 100);

  return (
    <div className="min-h-screen bg-[#060913] text-[#F8FAFC] px-4 sm:px-6 py-10 flex flex-col justify-center">
      <div className="max-w-3xl mx-auto w-full space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-1.5 text-xs font-mono-telemetry text-[#94A3B8] hover:text-[#00F0FF] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Exit Tour</span>
          </button>

          <span className="font-mono-telemetry text-xs text-[#00F0FF]">
            Guided City Tour · Step {current.step} of {TOUR_STEPS.length}
          </span>
        </div>

        {/* Progress Bar */}
        <div className="h-2 rounded-full bg-white/10 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#00F0FF] via-[#8B5CF6] to-[#10B981] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <GlassCard interactive={false} className="p-7 sm:p-9 space-y-5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#8B5CF6]/15 border border-[#8B5CF6]/35 text-xs font-mono-telemetry text-[#C4B5FD]">
            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Step {current.step}</span>
          </div>

          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#F8FAFC]">
            {current.title}
          </h1>

          <p className="text-sm sm:text-base text-[#94A3B8] leading-relaxed">{current.summary}</p>

          <div className="rounded-xl bg-[#00F0FF]/10 border border-[#00F0FF]/25 p-3.5 text-xs font-mono-telemetry text-[#00F0FF]">
            {current.highlight}
          </div>

          <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <PulseButton
                variant="secondary"
                size="sm"
                disabled={index === 0}
                onClick={() => setIndex((i) => Math.max(0, i - 1))}
              >
                Previous
              </PulseButton>
              <PulseButton variant="ghost" size="sm" onClick={() => setIndex(0)}>
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Restart</span>
              </PulseButton>
            </div>

            {index < TOUR_STEPS.length - 1 ? (
              <PulseButton
                variant="primary"
                size="sm"
                onClick={() => setIndex((i) => Math.min(TOUR_STEPS.length - 1, i + 1))}
              >
                <span>Next Step</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </PulseButton>
            ) : (
              <PulseButton variant="primary" size="sm" onClick={onOpenPilotDemo}>
                <span>Open Pilot Demo Mode</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </PulseButton>
            )}
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
