import { useEffect, useRef, useState } from 'react';
import {
  AttributionControl,
  Map as MapLibreMap,
  Marker,
  NavigationControl,
  Popup,
  setWorkerUrl,
  type GeoJSONSource,
  type MapLayerMouseEvent,
  type StyleSpecification,
} from 'maplibre-gl';
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import 'maplibre-gl/dist/maplibre-gl.css';

setWorkerUrl(maplibreWorkerUrl);
import { Info, Maximize2, Minimize2, RotateCcw } from 'lucide-react';
import type {
  DemoCivicMarker,
  MapLayerVisibility,
  PilotNeighborhood,
} from '../../types/pulse';
import {
  ISSUE_CATEGORY_META,
  ISSUE_STATUS_META,
  VIZAG_DEFAULT_CENTER,
  createPilotCircleGeoJSON,
} from '../../utils/geoDemoData';

interface CityMapProps {
  neighborhoods: PilotNeighborhood[];
  selectedNeighborhood: PilotNeighborhood | null;
  markers: DemoCivicMarker[];
  layers: MapLayerVisibility;
  onSelectMarker: (marker: DemoCivicMarker | null) => void;
  onSelectNeighborhood: (id: string) => void;
}

type BasemapMode = 'satellite' | 'streets' | 'dark';

function buildBasemapStyle(mode: BasemapMode): StyleSpecification {
  if (mode === 'satellite') {
    return {
      version: 8,
      name: 'PULSE Satellite',
      sources: {
        'esri-imagery': {
          type: 'raster',
          tiles: [
            'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
          ],
          tileSize: 256,
          maxzoom: 17,
          attribution: 'Tiles &copy; Esri, Maxar, Earthstar Geographics',
        },
        'esri-labels': {
          type: 'raster',
          tiles: [
            'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
          ],
          tileSize: 256,
          maxzoom: 15,
        },
      },
      layers: [
        { id: 'bg', type: 'background', paint: { 'background-color': '#060913' } },
        { id: 'satellite-base', type: 'raster', source: 'esri-imagery' },
        { id: 'satellite-labels', type: 'raster', source: 'esri-labels' },
      ],
    };
  }

  if (mode === 'streets') {
    return {
      version: 8,
      name: 'PULSE Streets',
      sources: {
        'esri-streets': {
          type: 'raster',
          tiles: [
            'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
          ],
          tileSize: 256,
          maxzoom: 17,
          attribution: 'Tiles &copy; Esri &amp; OpenStreetMap contributors',
        },
      },
      layers: [
        { id: 'bg', type: 'background', paint: { 'background-color': '#060913' } },
        { id: 'streets-base', type: 'raster', source: 'esri-streets' },
      ],
    };
  }

  return {
    version: 8,
    name: 'PULSE Dark Civic',
    sources: {
      'esri-dark': {
        type: 'raster',
        tiles: [
          'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}',
        ],
        tileSize: 256,
        maxzoom: 15,
        attribution: 'Tiles &copy; Esri, HERE, Garmin, OpenStreetMap',
      },
      'esri-dark-ref': {
        type: 'raster',
        tiles: [
          'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}',
        ],
        tileSize: 256,
        maxzoom: 15,
      },
    },
    layers: [
      { id: 'bg', type: 'background', paint: { 'background-color': '#060913' } },
      { id: 'dark-base', type: 'raster', source: 'esri-dark' },
      { id: 'dark-ref', type: 'raster', source: 'esri-dark-ref' },
    ],
  };
}

function markersToGeoJSON(markers: DemoCivicMarker[]): GeoJSON.FeatureCollection<GeoJSON.Point> {
  return {
    type: 'FeatureCollection',
    features: markers.map((m) => ({
      type: 'Feature',
      properties: {
        id: m.id,
        neighborhoodId: m.neighborhoodId,
        title: m.title,
        description: m.description,
        category: m.category,
        categoryLabel: ISSUE_CATEGORY_META[m.category].label,
        color: ISSUE_CATEGORY_META[m.category].color,
        status: m.status,
        statusLabel: ISSUE_STATUS_META[m.status].label,
        upvotes: m.upvotes,
        reportedAt: m.reportedAt,
      },
      geometry: {
        type: 'Point',
        coordinates: [m.lng, m.lat],
      },
    })),
  };
}

export function CityMap({
  neighborhoods,
  selectedNeighborhood,
  markers,
  layers,
  onSelectMarker,
  onSelectNeighborhood,
}: CityMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const popupRef = useRef<Popup | null>(null);
  const nbMarkersRef = useRef<Marker[]>([]);
  const [basemap, setBasemap] = useState<BasemapMode>('satellite');
  const [mapReady, setMapReady] = useState(false);
  const [mapError, setMapError] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const markersRef = useRef(markers);
  markersRef.current = markers;
  const neighborhoodsRef = useRef(neighborhoods);
  neighborhoodsRef.current = neighborhoods;
  const layersRef = useRef(layers);
  layersRef.current = layers;
  const selectedNbRef = useRef(selectedNeighborhood);
  selectedNbRef.current = selectedNeighborhood;
  const onSelectMarkerRef = useRef(onSelectMarker);
  onSelectMarkerRef.current = onSelectMarker;
  const onSelectNeighborhoodRef = useRef(onSelectNeighborhood);
  onSelectNeighborhoodRef.current = onSelectNeighborhood;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let map: MapLibreMap;
    try {
      map = new MapLibreMap({
        container,
        style: buildBasemapStyle('satellite'),
        center: [VIZAG_DEFAULT_CENTER.lng, VIZAG_DEFAULT_CENTER.lat],
        zoom: VIZAG_DEFAULT_CENTER.zoom,
        maxZoom: 19,
        pitch: 32,
        bearing: VIZAG_DEFAULT_CENTER.bearing,
        attributionControl: false,
      });
    } catch (err) {
      setMapError(
        err instanceof Error
          ? `MapLibre initialization failed: ${err.message}`
          : 'WebGL or MapLibre could not initialize in this browser.'
      );
      return;
    }

    mapRef.current = map;

    map.addControl(new NavigationControl({ visualizePitch: true }), 'top-right');
    map.addControl(new AttributionControl({ compact: true }), 'bottom-right');

    const setupLayers = () => {
      if (!map.getSource('pilot-zones-source')) {
        map.addSource('pilot-zones-source', {
          type: 'geojson',
          data: createPilotCircleGeoJSON(neighborhoodsRef.current),
        });
      }

      if (!map.getLayer('pilot-zones-fill')) {
        map.addLayer({
          id: 'pilot-zones-fill',
          type: 'fill',
          source: 'pilot-zones-source',
          paint: {
            'fill-color': '#00F0FF',
            'fill-opacity': 0.12,
          },
        });
      }

      if (!map.getLayer('pilot-zones-outline')) {
        map.addLayer({
          id: 'pilot-zones-outline',
          type: 'line',
          source: 'pilot-zones-source',
          paint: {
            'line-color': '#00F0FF',
            'line-width': 2,
            'line-dasharray': [3, 3],
            'line-opacity': 0.85,
          },
        });
      }

      if (!map.getSource('reports-heatmap-source')) {
        map.addSource('reports-heatmap-source', {
          type: 'geojson',
          data: markersToGeoJSON(markersRef.current),
        });
      }

      if (!map.getLayer('reports-heatmap-layer')) {
        map.addLayer({
          id: 'reports-heatmap-layer',
          type: 'heatmap',
          source: 'reports-heatmap-source',
          paint: {
            'heatmap-weight': 1,
            'heatmap-intensity': 1.25,
            'heatmap-radius': 36,
            'heatmap-opacity': 0.75,
            'heatmap-color': [
              'interpolate',
              ['linear'],
              ['heatmap-density'],
              0,
              'rgba(6, 9, 19, 0)',
              0.25,
              'rgba(0, 240, 255, 0.5)',
              0.55,
              'rgba(139, 92, 246, 0.75)',
              0.85,
              'rgba(255, 77, 109, 0.92)',
            ],
          },
        });
      }

      if (!map.getSource('reports-cluster-source')) {
        map.addSource('reports-cluster-source', {
          type: 'geojson',
          data: markersToGeoJSON(markersRef.current),
          cluster: true,
          clusterMaxZoom: 13,
          clusterRadius: 42,
        });
      }

      if (!map.getLayer('clusters')) {
        map.addLayer({
          id: 'clusters',
          type: 'circle',
          source: 'reports-cluster-source',
          filter: ['has', 'point_count'],
          paint: {
            'circle-color': [
              'step',
              ['get', 'point_count'],
              '#00F0FF',
              4,
              '#8B5CF6',
              8,
              '#FF4D6D',
            ],
            'circle-radius': ['step', ['get', 'point_count'], 15, 4, 20, 8, 25],
            'circle-stroke-width': 2.5,
            'circle-stroke-color': '#060913',
          },
        });
      }

      if (!map.getLayer('unclustered-point')) {
        map.addLayer({
          id: 'unclustered-point',
          type: 'circle',
          source: 'reports-cluster-source',
          filter: ['!', ['has', 'point_count']],
          paint: {
            'circle-color': ['get', 'color'],
            'circle-radius': 9,
            'circle-stroke-width': 2.5,
            'circle-stroke-color': '#FFFFFF',
          },
        });
      }

      if (nbMarkersRef.current.length === 0) {
        nbMarkersRef.current = neighborhoodsRef.current.map((n) => {
          const el = document.createElement('button');
          el.type = 'button';
          el.textContent = n.name;
          el.style.cssText =
            'padding:4px 10px;border-radius:999px;background:rgba(13,19,38,0.92);color:#F8FAFC;border:1px solid rgba(0,240,255,0.6);font-size:11px;font-weight:600;font-family:Inter,sans-serif;cursor:pointer;white-space:nowrap;box-shadow:0 4px 12px rgba(0,0,0,0.55);';
          el.addEventListener('click', (ev) => {
            ev.stopPropagation();
            onSelectNeighborhoodRef.current(n.id);
          });
          return new Marker({ element: el, anchor: 'bottom' })
            .setLngLat([n.lng, n.lat])
            .addTo(map);
        });
      }

      // Sync current layer visibility right after style reload
      const curLayers = layersRef.current;
      const setVis = (id: string, visible: boolean) => {
        if (map.getLayer(id)) {
          map.setLayoutProperty(id, 'visibility', visible ? 'visible' : 'none');
        }
      };
      setVis('clusters', curLayers.markers);
      setVis('unclustered-point', curLayers.markers);
      setVis('reports-heatmap-layer', curLayers.heatmap);
      setVis('pilot-zones-fill', curLayers.pilotZones);
      setVis('pilot-zones-outline', curLayers.pilotZones);

      map.resize();
      setMapReady(true);
    };

    map.on('style.load', setupLayers);
    map.on('load', setupLayers);

    map.on('click', 'clusters', async (e: MapLayerMouseEvent) => {
      const features = map.queryRenderedFeatures(e.point, { layers: ['clusters'] });
      const clusterId = features[0]?.properties?.cluster_id;
      const source = map.getSource('reports-cluster-source') as GeoJSONSource | undefined;
      if (!source || clusterId == null) return;
      const zoom = await source.getClusterExpansionZoom(clusterId);
      const geom = features[0].geometry as GeoJSON.Point;
      map.easeTo({
        center: geom.coordinates as [number, number],
        zoom,
      });
    });

    map.on('click', 'unclustered-point', (e: MapLayerMouseEvent) => {
      const feat = e.features?.[0];
      if (!feat) return;
      const props = feat.properties ?? {};
      const coords = (feat.geometry as GeoJSON.Point).coordinates as [number, number];

      const matched = markersRef.current.find((m) => m.id === props.id) ?? null;
      onSelectMarkerRef.current(matched);

      popupRef.current?.remove();
      popupRef.current = new Popup({ offset: 14, maxWidth: '280px' })
        .setLngLat(coords)
        .setHTML(
          `<div style="background:#0D1326;color:#F8FAFC;padding:10px 12px;border-radius:12px;border:1px solid rgba(255,255,255,0.14);font-family:Inter,sans-serif;">
            <div style="font-size:10px;text-transform:uppercase;letter-spacing:0.08em;color:#00F0FF;margin-bottom:4px;">${props.categoryLabel ?? ''}</div>
            <div style="font-size:13px;font-weight:600;margin-bottom:4px;">${props.title ?? ''}</div>
            <div style="font-size:11px;color:#94A3B8;line-height:1.4;margin-bottom:6px;">${props.description ?? ''}</div>
            <div style="display:flex;justify-content:space-between;font-size:11px;color:#94A3B8;">
              <span>Status: <strong style="color:#F8FAFC">${props.statusLabel ?? ''}</strong></span>
              <span>▲ ${props.upvotes ?? 0}</span>
            </div>
          </div>`
        )
        .addTo(map);
    });

    map.on('click', 'pilot-zones-fill', (e: MapLayerMouseEvent) => {
      const id = e.features?.[0]?.properties?.id;
      if (typeof id === 'string') {
        onSelectNeighborhoodRef.current(id);
      }
    });

    ['clusters', 'unclustered-point', 'pilot-zones-fill'].forEach((layerId) => {
      map.on('mouseenter', layerId, () => {
        map.getCanvas().style.cursor = 'pointer';
      });
      map.on('mouseleave', layerId, () => {
        map.getCanvas().style.cursor = '';
      });
    });

    const resizeObserver = new ResizeObserver(() => {
      map.resize();
    });
    resizeObserver.observe(container);

    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
      map.resize();
    };
    document.addEventListener('fullscreenchange', onFsChange);

    return () => {
      resizeObserver.disconnect();
      document.removeEventListener('fullscreenchange', onFsChange);
      nbMarkersRef.current.forEach((m) => m.remove());
      nbMarkersRef.current = [];
      popupRef.current?.remove();
      map.remove();
      mapRef.current = null;
      setMapReady(false);
    };
  }, []);

  // Switch basemap mode dynamically without recreating MapLibre instance
  const handleBasemapChange = (mode: BasemapMode) => {
    setBasemap(mode);
    const map = mapRef.current;
    if (!map) return;
    setMapReady(false);
    map.setStyle(buildBasemapStyle(mode));
  };

  // Sync neighborhoods GeoJSON without recreating map
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    (map.getSource('pilot-zones-source') as GeoJSONSource | undefined)?.setData(
      createPilotCircleGeoJSON(neighborhoods)
    );
  }, [neighborhoods, mapReady]);

  // Sync filtered markers
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    const data = markersToGeoJSON(markers);
    (map.getSource('reports-cluster-source') as GeoJSONSource | undefined)?.setData(data);
    (map.getSource('reports-heatmap-source') as GeoJSONSource | undefined)?.setData(data);
  }, [markers, mapReady]);

  // Sync layer visibility & selected neighborhood highlight
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;

    const setVis = (id: string, visible: boolean) => {
      if (map.getLayer(id)) {
        map.setLayoutProperty(id, 'visibility', visible ? 'visible' : 'none');
      }
    };

    setVis('clusters', layers.markers);
    setVis('unclustered-point', layers.markers);
    setVis('reports-heatmap-layer', layers.heatmap);
    setVis('pilot-zones-fill', layers.pilotZones);
    setVis('pilot-zones-outline', layers.pilotZones);

    if (map.getLayer('pilot-zones-fill')) {
      const activeId = selectedNeighborhood?.id ?? '';
      map.setPaintProperty('pilot-zones-fill', 'fill-opacity', [
        'case',
        ['==', ['get', 'id'], activeId],
        0.24,
        0.08,
      ]);
      map.setPaintProperty('pilot-zones-outline', 'line-width', [
        'case',
        ['==', ['get', 'id'], activeId],
        2.5,
        1.4,
      ]);
    }
  }, [layers, selectedNeighborhood, mapReady]);

  // Fly to selected neighborhood (zoom 15.2 shows individual houses & streets!)
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady || !selectedNeighborhood) return;
    map.flyTo({
      center: [selectedNeighborhood.lng, selectedNeighborhood.lat],
      zoom: 15.2,
      pitch: 42,
      duration: 950,
    });
  }, [selectedNeighborhood, mapReady]);

  const handleResetView = () => {
    mapRef.current?.flyTo({
      center: [VIZAG_DEFAULT_CENTER.lng, VIZAG_DEFAULT_CENTER.lat],
      zoom: VIZAG_DEFAULT_CENTER.zoom,
      pitch: 32,
      bearing: VIZAG_DEFAULT_CENTER.bearing,
      duration: 900,
    });
  };

  const handleToggleFullscreen = async () => {
    if (!wrapperRef.current) return;
    if (!document.fullscreenElement) {
      await wrapperRef.current.requestFullscreen?.();
    } else {
      await document.exitFullscreen?.();
    }
  };

  if (mapError) {
    return (
      <div className="h-[440px] sm:h-[500px] lg:h-[540px] rounded-2xl border border-white/10 bg-[#060913] flex flex-col items-center justify-center p-6 text-center">
        <p className="font-display text-lg font-semibold text-[#F8FAFC]">Map Unavailable</p>
        <p className="mt-2 text-sm text-[#94A3B8] max-w-md">{mapError}</p>
      </div>
    );
  }

  return (
    <div
      ref={wrapperRef}
      className="relative h-[440px] sm:h-[500px] lg:h-[540px] w-full rounded-2xl overflow-hidden bg-[#060913]"
    >
      <div ref={containerRef} className="w-full h-full" />

      {/* Top-Left Map Controls & Basemap Switcher */}
      <div className="absolute top-3 left-3 z-10 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleResetView}
          aria-label="Reset map to default Visakhapatnam view"
          className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-xl bg-[#0D1326]/90 backdrop-blur-md border border-white/15 text-xs font-medium text-[#F8FAFC] hover:border-[#00F0FF]/50 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5 text-[#00F0FF]" aria-hidden="true" />
          <span>Reset</span>
        </button>

        <button
          type="button"
          onClick={handleToggleFullscreen}
          aria-label={isFullscreen ? 'Exit fullscreen map' : 'Enter fullscreen map'}
          className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#0D1326]/90 backdrop-blur-md border border-white/15 text-[#F8FAFC] hover:border-[#00F0FF]/50 transition-colors cursor-pointer"
        >
          {isFullscreen ? (
            <Minimize2 className="w-4 h-4" aria-hidden="true" />
          ) : (
            <Maximize2 className="w-4 h-4" aria-hidden="true" />
          )}
        </button>

        <div
          className="inline-flex rounded-xl bg-[#0D1326]/90 backdrop-blur-md p-0.5 border border-white/15"
          role="group"
          aria-label="Map basemap style"
        >
          {(
            [
              { id: 'satellite', label: 'Satellite' },
              { id: 'streets', label: 'Streets' },
              { id: 'dark', label: 'Dark' },
            ] as { id: BasemapMode; label: string }[]
          ).map((mode) => (
            <button
              key={mode.id}
              type="button"
              onClick={() => handleBasemapChange(mode.id)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
                basemap === mode.id
                  ? 'bg-[#00F0FF] text-[#060913] font-semibold'
                  : 'text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
            >
              {mode.label}
            </button>
          ))}
        </div>
      </div>

      {(layers.environmentPlaceholder || layers.trafficPlaceholder) && (
        <div className="absolute bottom-3 left-3 z-10 max-w-xs rounded-xl bg-[#0D1326]/92 backdrop-blur-md border border-[#F59E0B]/35 px-3 py-2 text-[11px] text-[#F8FAFC] flex items-start gap-2">
          <Info className="w-3.5 h-3.5 text-[#F59E0B] shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            {layers.environmentPlaceholder && layers.trafficPlaceholder
              ? 'Environmental & Traffic layers are UI placeholders (Phase 6+).'
              : layers.environmentPlaceholder
                ? 'Environmental layer is a Phase 6 placeholder; no live sensor stream active.'
                : 'Traffic corridor layer is a planned placeholder; no live traffic stream active.'}
          </span>
        </div>
      )}
    </div>
  );
}
