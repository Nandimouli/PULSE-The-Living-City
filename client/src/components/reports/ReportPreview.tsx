import { Camera, CheckCircle2, Clock, MapPin } from 'lucide-react';
import { GlassCard } from '../common/GlassCard';
import { PulseButton } from '../common/PulseButton';
import { SectionHeading } from '../common/SectionHeading';
import { CommunityFeed } from './CommunityFeed';
import { ReportTracker } from './ReportTracker';

interface ReportPreviewProps {
  onOpenReportModal: () => void;
  onSelectReport: (reportId: string) => void;
  onRequireAuth: () => void;
}

export function ReportPreview({
  onOpenReportModal,
  onSelectReport,
  onRequireAuth,
}: ReportPreviewProps) {
  return (
    <section id="community" className="relative py-20 sm:py-28 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto space-y-8">
        <SectionHeading
          eyebrow="Real-Time Community Platform"
          badge="Phase 5 Live"
          title="Snap, Report, Track &amp; Collaborate"
          description="Submit geo-tagged civic issues with photo evidence, track progress by unique code, confirm community reports, and follow live updates across Visakhapatnam."
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left: Snap & Report CTA Card */}
          <div className="lg:col-span-4 flex flex-col">
            <GlassCard interactive={false} className="p-6 sm:p-7 flex-1 flex flex-col justify-between">
              <div className="space-y-5">
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-[#00F0FF]/10 border border-[#00F0FF]/25 flex items-center justify-center shrink-0">
                    <Camera className="w-5 h-5 text-[#00F0FF]" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="font-display text-base font-semibold text-[#F8FAFC]">
                      1. Snap Photo Evidence
                    </h3>
                    <p className="mt-1 text-sm text-[#94A3B8]">
                      Preview, replace, or remove photos stored securely in Supabase Storage.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-[#8B5CF6]/10 border border-[#8B5CF6]/25 flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5 text-[#8B5CF6]" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="font-display text-base font-semibold text-[#F8FAFC]">
                      2. GPS or Manual Pin
                    </h3>
                    <p className="mt-1 text-sm text-[#94A3B8]">
                      Use on-demand GPS or select Visakhapatnam coordinates manually.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-[#10B981]/10 border border-[#10B981]/25 flex items-center justify-center shrink-0">
                    <Clock className="w-5 h-5 text-[#10B981]" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="font-display text-base font-semibold text-[#F8FAFC]">
                      3. Moderated Public Feed
                    </h3>
                    <p className="mt-1 text-sm text-[#94A3B8]">
                      Reports start as Submitted (private) and broadcast live once approved.
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-7 pt-5 border-t border-white/10 space-y-2.5">
                <PulseButton variant="primary" size="md" onClick={onOpenReportModal} className="w-full">
                  <Camera className="w-4 h-4" aria-hidden="true" />
                  <span>Report Civic Issue</span>
                </PulseButton>
                <p className="text-[11px] text-[#94A3B8] flex items-center justify-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#10B981]" aria-hidden="true" />
                  Generates unique PULSE tracking code
                </p>
              </div>
            </GlassCard>
          </div>

          {/* Right: Live Community Activity Feed */}
          <div className="lg:col-span-8">
            <CommunityFeed onSelectReport={onSelectReport} />
          </div>
        </div>

        {/* Report Tracking by Code */}
        <ReportTracker onRequireAuth={onRequireAuth} />
      </div>
    </section>
  );
}
