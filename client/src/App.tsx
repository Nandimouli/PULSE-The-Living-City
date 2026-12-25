import { Suspense, lazy, useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { RealtimeProvider } from './context/RealtimeContext';
import { LandingPage } from './pages/LandingPage';

const AdminControlRoom = lazy(() =>
  import('./pages/AdminControlRoom').then((m) => ({ default: m.AdminControlRoom }))
);
const GuidedCityTour = lazy(() =>
  import('./pages/GuidedCityTour').then((m) => ({ default: m.GuidedCityTour }))
);
const PilotDemoPage = lazy(() =>
  import('./pages/PilotDemoPage').then((m) => ({ default: m.PilotDemoPage }))
);
const DigitalTwinPage = lazy(() =>
  import('./pages/DigitalTwinPage').then((m) => ({ default: m.DigitalTwinPage }))
);
const WhatIfSimulatorPage = lazy(() =>
  import('./pages/WhatIfSimulatorPage').then((m) => ({ default: m.WhatIfSimulatorPage }))
);

export function App() {
  const [route, setRoute] = useState<string>(() => window.location.pathname);

  useEffect(() => {
    const onPopState = () => setRoute(window.location.pathname);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = (path: string) => {
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
      setRoute(path);
      window.scrollTo({ top: 0 });
    }
  };

  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <RealtimeProvider>
          {route.startsWith('/admin') ? (
            <Suspense
              fallback={
                <div className="min-h-screen bg-[#060913] text-[#00F0FF] flex items-center justify-center font-mono-telemetry text-sm">
                  Loading Admin Control Room...
                </div>
              }
            >
              <AdminControlRoom onBackHome={() => navigate('/')} />
            </Suspense>
          ) : route.startsWith('/city-tour') ? (
            <Suspense
              fallback={
                <div className="min-h-screen bg-[#060913] text-[#00F0FF] flex items-center justify-center font-mono-telemetry text-sm">
                  Loading Guided City Tour...
                </div>
              }
            >
              <GuidedCityTour
                onExit={() => navigate('/')}
                onOpenPilotDemo={() => navigate('/pilot')}
              />
            </Suspense>
          ) : route.startsWith('/pilot') ? (
            <Suspense
              fallback={
                <div className="min-h-screen bg-[#060913] text-[#00F0FF] flex items-center justify-center font-mono-telemetry text-sm">
                  Loading Pilot Demo Mode...
                </div>
              }
            >
              <PilotDemoPage onExit={() => navigate('/')} />
            </Suspense>
          ) : route.startsWith('/digital-twin') ? (
            <Suspense
              fallback={
                <div className="min-h-screen bg-[#040711] text-[#00F0FF] flex items-center justify-center font-mono-telemetry text-sm">
                  Initializing Live City Digital Twin...
                </div>
              }
            >
              <DigitalTwinPage onExit={() => navigate('/')} />
            </Suspense>
          ) : route.startsWith('/simulator') ? (
            <Suspense
              fallback={
                <div className="min-h-screen bg-[#040711] text-[#00F0FF] flex items-center justify-center font-mono-telemetry text-sm">
                  Loading What If City Simulator...
                </div>
              }
            >
              <WhatIfSimulatorPage onExit={() => navigate('/')} />
            </Suspense>
          ) : (
            <LandingPage onNavigate={navigate} />
          )}
        </RealtimeProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}

export default App;
