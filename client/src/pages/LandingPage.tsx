import { useEffect, useState } from 'react';
import { LoadingAnimation } from '../components/common/LoadingAnimation';
import { AiCityAssistant } from '../components/assistant/AiCityAssistant';
import { ProfileModal } from '../components/common/ProfileModal';
import { ReportModal } from '../components/common/ReportModal';
import { ScrollProgress } from '../components/common/ScrollProgress';
import { AboutSection } from '../components/layout/AboutSection';
import { FeaturesSection } from '../components/layout/FeaturesSection';
import { Footer } from '../components/layout/Footer';
import { HeroSection } from '../components/layout/HeroSection';
import { HowItWorks } from '../components/layout/HowItWorks';
import { IntelligenceSection } from '../components/layout/IntelligenceSection';
import { MissionsSection } from '../components/layout/MissionsSection';
import { Navbar } from '../components/layout/Navbar';
import { TimeMachineSection } from '../components/layout/TimeMachineSection';
import { CityPreview } from '../components/map/CityPreview';
import { BeforeAfterShowcase } from '../components/pilot/BeforeAfterShowcase';
import { CitizenImpactWall } from '../components/pilot/CitizenImpactWall';
import { CityHeartbeatMonitor } from '../components/pilot/CityHeartbeatMonitor';
import { ExploreVizagSection } from '../components/pilot/ExploreVizagSection';
import { LiveActivityTicker } from '../components/pilot/LiveActivityTicker';
import { PilotIntroOverlay } from '../components/pilot/PilotIntroOverlay';
import { ReportDetailsModal } from '../components/reports/ReportDetailsModal';
import { ReportPreview } from '../components/reports/ReportPreview';

interface LandingPageProps {
  onNavigate?: (path: string) => void;
}

const INTRO_SESSION_KEY = 'pulse_pilot_intro_seen';

export function LandingPage({ onNavigate }: LandingPageProps) {
  const [loading, setLoading] = useState(true);
  const [showIntro, setShowIntro] = useState(() => {
    try {
      return sessionStorage.getItem(INTRO_SESSION_KEY) !== '1';
    } catch {
      return false;
    }
  });
  const [profileOpen, setProfileOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setLoading(false), 350);
    return () => window.clearTimeout(timer);
  }, []);

  const dismissIntro = () => {
    setShowIntro(false);
    try {
      sessionStorage.setItem(INTRO_SESSION_KEY, '1');
    } catch {
      // Ignore storage restrictions
    }
  };

  return (
    <div className="min-h-screen bg-[#060913] text-[#F8FAFC] relative">
      <LoadingAnimation visible={loading} />
      <PilotIntroOverlay visible={!loading && showIntro} onDismiss={dismissIntro} />
      <ScrollProgress />
      <Navbar
        onOpenProfile={() => setProfileOpen(true)}
        onSelectReport={(id) => setSelectedReportId(id)}
        onNavigateAdmin={() => onNavigate?.('/admin')}
      />

      <main>
        <HeroSection
          onStartTour={() => onNavigate?.('/city-tour')}
          onOpenReport={() => setReportOpen(true)}
          onOpenPilotDemo={() => onNavigate?.('/pilot')}
          onOpenDigitalTwin={() => onNavigate?.('/digital-twin')}
        />
        <LiveActivityTicker />
        <CityHeartbeatMonitor />
        <CityPreview onOpenDigitalTwin={() => onNavigate?.('/digital-twin')} />
        <ExploreVizagSection />
        <AboutSection />
        <IntelligenceSection />
        <TimeMachineSection onOpenSimulator={() => onNavigate?.('/simulator')} />
        <BeforeAfterShowcase />
        <ReportPreview
          onOpenReportModal={() => setReportOpen(true)}
          onSelectReport={(id) => setSelectedReportId(id)}
          onRequireAuth={() => setProfileOpen(true)}
        />
        <FeaturesSection />
        <MissionsSection />
        <CitizenImpactWall
          onOpenPassport={() => setProfileOpen(true)}
          onStartTour={() => onNavigate?.('/city-tour')}
        />
        <HowItWorks />
      </main>

      <Footer />

      <ProfileModal open={profileOpen} onClose={() => setProfileOpen(false)} />
      <ReportModal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        onRequireAuth={() => setProfileOpen(true)}
      />
      <ReportDetailsModal
        reportId={selectedReportId}
        onClose={() => setSelectedReportId(null)}
        onRequireAuth={() => setProfileOpen(true)}
      />

      <AiCityAssistant
        onSelectReport={(id) => setSelectedReportId(id)}
        onSelectLocation={(loc) => {
          if (loc.reportId) {
            setSelectedReportId(loc.reportId);
          } else {
            document.getElementById('live-city')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }}
      />
    </div>
  );
}
