import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ErrorBoundary } from '../components/common/ErrorBoundary';
import { ProfileModal } from '../components/common/ProfileModal';
import { TwinGeoMap } from '../components/digitaltwin/TwinGeoMap';
import {
  TwinHologramCanvas,
  type TwinCameraHandle,
  type TwinLayerState,
} from '../components/digitaltwin/TwinHologramCanvas';
import { TwinHudOverlay } from '../components/digitaltwin/TwinHudOverlay';
import { TwinLoadingOverlay } from '../components/digitaltwin/TwinLoadingOverlay';
import { ReportDetailsModal } from '../components/reports/ReportDetailsModal';
import { useNeighborhoods } from '../hooks/useNeighborhoods';
import { useRealtimeReports } from '../hooks/useRealtimeReports';
import { useReports } from '../hooks/useReports';
import {
  fetchDirectVizagAirQuality,
  fetchDirectVizagWeather,
} from '../services/openMeteoClient';
import type { DemoCivicMarker } from '../types/pulse';
import { DEMO_CIVIC_MARKERS } from '../utils/geoDemoData';

interface DigitalTwinPageProps {
  onExit: () => void;
}

export function DigitalTwinPage({ onExit }: DigitalTwinPageProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const cameraRef = useRef<TwinCameraHandle>(null);

  const { neighborhoods } = useNeighborhoods();
  const { reports, isDemoFallback, reload } = useReports();
  useRealtimeReports(reload);

  const [booting, setBooting] = useState(true);
  const [twinMode, setTwinMode] = useState<'hologram' | 'geomap'>('hologram');
  const [selectedNeighborhoodId, setSelectedNeighborhoodId] = useState<string | null>('rk-beach');
  const [selectedMarker, setSelectedMarker] = useState<DemoCivicMarker | null>(null);
  const [autoRotate, setAutoRotate] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const [layers, setLayers] = useState<TwinLayerState>({
    issues: true,
    traffic: false,
    weather: true,
    pollution: false,
    infrastructure: true,
  });

  const [weatherSummary, setWeatherSummary] = useState<{
    temp: number | null;
    condition: string;
    wind: number | null;
  }>({ temp: null, condition: 'Loading...', wind: null });

  const [aqiSummary, setAqiSummary] = useState<{ aqi: number | null; category: string }>({
    aqi: null,
    category: 'Loading...',
  });

  const [detailReportId, setDetailReportId] = useState<string | null>(null);
  const [profileOpen, setProfileOpen] = useState(false);

  useEffect(() => {
    let active = true;
    fetchDirectVizagWeather()
      .then((w) => {
        if (!active) return;
        setWeatherSummary({
          temp: w.current?.temperatureC ?? null,
          condition: w.current?.condition ?? 'Unavailable',
          wind: w.current?.windSpeedKmh ?? null,
        });
      })
      .catch(() => {
        if (active) setWeatherSummary({ temp: null, condition: 'Unavailable', wind: null });
      });

    fetchDirectVizagAirQuality()
      .then((aq) => {
        if (!active) return;
        setAqiSummary({
          aqi: aq.current?.aqi ?? null,
          category: aq.current?.category ?? 'Unavailable',
        });
      })
      .catch(() => {
        if (active) setAqiSummary({ aqi: null, category: 'Unavailable' });
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const markers = useMemo(
    () => (reports.length > 0 ? reports : DEMO_CIVIC_MARKERS),
    [reports]
  );

  const selectedNeighborhood = useMemo(
    () => neighborhoods.find((n) => n.id === selectedNeighborhoodId) ?? null,
    [neighborhoods, selectedNeighborhoodId]
  );

  const handleToggleLayer = useCallback((key: keyof TwinLayerState) => {
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const handleToggleFullscreen = useCallback(() => {
    const el = rootRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      el.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  return (
    <div
      ref={rootRef}
      className="relative w-screen h-screen overflow-hidden bg-[#040711] text-[#F8FAFC] select-none"
    >
      <TwinLoadingOverlay visible={booting} onComplete={() => setBooting(false)} />

      <ErrorBoundary>
        {twinMode === 'hologram' ? (
          <TwinHologramCanvas
            ref={cameraRef}
            neighborhoods={neighborhoods}
            selectedNeighborhood={selectedNeighborhood}
            markers={markers}
            selectedMarker={selectedMarker}
            layers={layers}
            autoRotate={autoRotate}
            weatherCondition={weatherSummary.condition}
            aqiValue={aqiSummary.aqi}
            onSelectNeighborhood={(id) => {
              setSelectedNeighborhoodId(id);
              setSelectedMarker(null);
            }}
            onSelectMarker={(m) => setSelectedMarker(m)}
          />
        ) : (
          <TwinGeoMap
            ref={cameraRef}
            neighborhoods={neighborhoods}
            selectedNeighborhood={selectedNeighborhood}
            markers={markers}
            layers={layers}
            onSelectNeighborhood={(id) => {
              setSelectedNeighborhoodId(id);
              setSelectedMarker(null);
            }}
            onSelectMarker={(m) => setSelectedMarker(m)}
          />
        )}
      </ErrorBoundary>

      <TwinHudOverlay
        twinMode={twinMode}
        onChangeTwinMode={setTwinMode}
        neighborhoods={neighborhoods}
        selectedNeighborhood={selectedNeighborhood}
        onSelectNeighborhood={(id) => {
          setSelectedNeighborhoodId(id);
          setSelectedMarker(null);
        }}
        markers={markers}
        selectedMarker={selectedMarker}
        onSelectMarker={setSelectedMarker}
        layers={layers}
        onToggleLayer={handleToggleLayer}
        autoRotate={autoRotate}
        onToggleAutoRotate={() => setAutoRotate((v) => !v)}
        isFullscreen={isFullscreen}
        onToggleFullscreen={handleToggleFullscreen}
        onZoomIn={() => cameraRef.current?.zoomIn()}
        onZoomOut={() => cameraRef.current?.zoomOut()}
        onRotateLeft={() => cameraRef.current?.rotateLeft()}
        onRotateRight={() => cameraRef.current?.rotateRight()}
        onToggleTilt={() => cameraRef.current?.toggleTilt()}
        onResetView={() => {
          setSelectedNeighborhoodId(null);
          setSelectedMarker(null);
          cameraRef.current?.resetView();
        }}
        isDemoFallback={isDemoFallback || reports.length === 0}
        weatherSummary={weatherSummary}
        aqiSummary={aqiSummary}
        onOpenReportDetails={(id) => setDetailReportId(id)}
        onExit={onExit}
      />

      <ReportDetailsModal
        reportId={detailReportId}
        onClose={() => setDetailReportId(null)}
        onRequireAuth={() => setProfileOpen(true)}
      />
      <ProfileModal open={profileOpen} onClose={() => setProfileOpen(false)} />
    </div>
  );
}
