import { useState } from 'react';
import { CheckCircle2, SlidersHorizontal } from 'lucide-react';
import { GlassCard } from '../common/GlassCard';
import { SectionHeading } from '../common/SectionHeading';

export function BeforeAfterShowcase() {
  const [sliderPct, setSliderPct] = useState(50);

  return (
    <section id="before-after" className="relative py-20 sm:py-24 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto">
        <SectionHeading
          eyebrow="Signature Feature · Before vs After"
          badge="Pilot Demo Illustration"
          title="Visualizing Civic Resolution Impact"
          description="Compare reported conditions against verified resolution outcomes. Shown below is a clearly labeled Pilot Demo Mode illustration; real resolution photo pairs appear as verified cases close."
        />

        <GlassCard interactive={false} className="p-6 sm:p-8 space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            {/* Interactive Comparison Slider */}
            <div className="lg:col-span-7 space-y-3">
              <div className="relative h-64 sm:h-72 rounded-2xl overflow-hidden border border-white/15 bg-[#060913] select-none">
                {/* After Layer */}
                <div className="absolute inset-0 bg-gradient-to-br from-[#062822] via-[#0A192F] to-[#060913] flex flex-col items-center justify-center p-6 text-center">
                  <CheckCircle2 className="w-10 h-10 text-[#10B981] mb-2" aria-hidden="true" />
                  <p className="font-display text-lg font-bold text-[#10B981]">
                    AFTER · Illuminated Promenade (Sample)
                  </p>
                  <p className="text-xs text-[#94A3B8] max-w-xs mt-1">
                    LED streetlighting restored along coastal pedestrian stretch.
                  </p>
                </div>

                {/* Before Layer Clipped */}
                <div
                  className="absolute inset-0 bg-gradient-to-br from-[#3B0A1A] via-[#1B0D1E] to-[#060913] flex flex-col items-center justify-center p-6 text-center"
                  style={{ clipPath: `inset(0 ${100 - sliderPct}% 0 0)` }}
                >
                  <SlidersHorizontal className="w-10 h-10 text-[#FF4D6D] mb-2" aria-hidden="true" />
                  <p className="font-display text-lg font-bold text-[#FF4D6D]">
                    BEFORE · Reported Outage (Sample)
                  </p>
                  <p className="text-xs text-[#94A3B8] max-w-xs mt-1">
                    Dark coastal walkway section flagged by evening commuters.
                  </p>
                </div>

                {/* Divider Line */}
                <div
                  className="absolute inset-y-0 w-0.5 bg-[#00F0FF] shadow-[0_0_12px_#00F0FF]"
                  style={{ left: `${sliderPct}%` }}
                />
              </div>

              <div className="flex items-center gap-3">
                <span className="font-mono-telemetry text-[11px] text-[#FF4D6D]">Before</span>
                <input
                  type="range"
                  min={5}
                  max={95}
                  value={sliderPct}
                  onChange={(e) => setSliderPct(Number(e.target.value))}
                  aria-label="Before and after comparison slider"
                  className="flex-1 accent-[#00F0FF]"
                />
                <span className="font-mono-telemetry text-[11px] text-[#10B981]">After</span>
              </div>
            </div>

            {/* Metadata */}
            <div className="lg:col-span-5 space-y-3 text-xs">
              <span className="inline-block font-mono-telemetry text-[11px] px-2.5 py-1 rounded-full bg-[#F59E0B]/15 text-[#F59E0B]">
                Sample Pilot Illustration
              </span>
              <h3 className="font-display text-xl font-bold text-[#F8FAFC]">
                RK Beach Walkway Lighting Restoration
              </h3>
              <div className="space-y-2 rounded-2xl bg-white/[0.04] border border-white/10 p-4">
                <div className="flex justify-between">
                  <span className="text-[#94A3B8]">Category</span>
                  <span className="text-[#F8FAFC] font-medium">Street Lighting</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#94A3B8]">Corridor</span>
                  <span className="text-[#F8FAFC] font-medium">RK Beach</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#94A3B8]">Status</span>
                  <span className="text-[#10B981] font-mono-telemetry">Verified Resolution (Sample)</span>
                </div>
              </div>
              <p className="text-[#94A3B8] leading-relaxed">
                Real before/after evidence is displayed only when uploaded and verified through the
                live moderation pipeline.
              </p>
            </div>
          </div>
        </GlassCard>
      </div>
    </section>
  );
}
