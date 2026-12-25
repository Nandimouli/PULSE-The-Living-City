import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import {
  AttributionControl,
  Map as MapLibreMap,
  Marker,
  setWorkerUrl,
  type GeoJSONSource,
  type MapLayerMouseEvent,
  type StyleSpecification,
} from 'maplibre-gl';
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import 'maplibre-gl/dist/maplibre-gl.css';
import type { DemoCivicMarker, PilotNeighborhood } from '../../types/pulse';
import {
  ISSUE_CATEGORY_META,
  ISSUE_STATUS_META,
  VIZAG_DEFAULT_CENTER,
  createPilotCircleGeoJSON,
} from '../../utils/geoDemoData';
import type { TwinCameraHandle, TwinLayerState } from './TwinHologramCanvas';

setWorkerUrl(maplibreWorkerUrl);

interface TwinGeoMapProps {
  neighborhoods: PilotNeighborhood[];
  selectedNeighborhood: PilotNeighborhood | null;
  markers: DemoCivicMarker[];
  layers: TwinLayerState;
  onSelectNeighborhood: (id: string) => void;
  onSelectMarker: (marker: DemoCivicMarker) => void;
}

const VIZAG_GLOW_ROADS: GeoJSON.FeatureCollection<GeoJSON.LineString> = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      properties: { name: 'NH-16 / Gajuwaka - Dwaraka Nagar Corridor', kind: 'arterial' },
      geometry: {
        type: 'LineString',
        coordinates: [
          [83.2096, 17.6905],
          [83.258, 17.711],
          [83.3075, 17.7294],
        ],
      },
    },
    {
      type: 'Feature',
      properties: { name: 'Beach Road Coastal Stretch', kind: 'coastal' },
      geometry: {
        type: 'LineString',
        coordinates: [
          [83.3237, 17.7143],
          [83.3315, 17.724],
          [83.3385, 17.7345],
          [83.3344, 17.7413],
        ],
      },
    },
    {
      type: 'Feature',
      properties: { name: 'Dwaraka Nagar - MVP Link', kind: 'connector' },
      geometry: {
        type: 'LineString',
        coordinates: [
          [83.3075, 17.7294],
          [83.321, 17.735],
          [83.3344, 17.7413],
        ],
      },
    },
  ],
};

function buildTwinDarkStyle(): StyleSpecification {
  return {
    version: 8,
    name: 'PULSE Digital Twin Dark',
    sources: {
      'esri-dark': {
        type: 'raster',
        tiles: [
          'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}',
        ],
        tileSize: 256,
        maxzoom: 16,
        attribution: 'Tiles &copy; Esri, HERE, Garmin, OpenStreetMap',
      },
      'esri-dark-ref': {
        type: 'raster',
        tiles: [
          'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}',
        ],
        tileSize: 256,
        maxzoom: 16,
      },
    },
    layers: [
      { id: 'bg', type: 'background', paint: { 'background-color': '#040711' } },
      {
        id: 'dark-base',
        type: 'raster',
        source: 'esri-dark',
        paint: { 'raster-brightness-max': 0.72, 'raster-contrast': 0.25 },
      },
      { id: 'dark-ref', type: 'raster', source: 'esri-dark-ref', paint: { 'raster-opacity': 0.65 } },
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
        color: ISSUE_CATEGORY_META[m.category].color,
        statusColor: ISSUE_STATUS_META[m.status].color,
      },
      geometry: { type: 'Point', coordinates: [m.lng, m.lat] },
    })),
  };
}

export const TwinGeoMap = forwardRef<TwinCameraHandle, TwinGeoMapProps>(function TwinGeoMap(
  {
    neighborhoods,
    selectedNeighborhood,
    markers,
    layers,
    onSelectNeighborhood,
    onSelectMarker,
  },
  ref
) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const neighborhoodMarkersRef = useRef<Marker[]>([]);
  const markersRef = useRef(markers);
  const onSelectMarkerRef = useRef(onSelectMarker);
  const onSelectNeighborhoodRef = useRef(onSelectNeighborhood);

  markersRef.current = markers;
  onSelectMarkerRef.current = onSelectMarker;
  onSelectNeighborhoodRef.current = onSelectNeighborhood;

  useImperativeHandle(ref, () => ({
    zoomIn: () => mapRef.current?.zoomIn({ duration: 350 }),
    zoomOut: () => mapRef.current?.zoomOut({ duration: 350 }),
    rotateLeft: () => {
      const m = mapRef.current;
      if (!m) return;
      m.easeTo({ bearing: m.getBearing() - 25, duration: 400 });
    },
    rotateRight: () => {
      const m = mapRef.current;
      if (!m) return;
      m.easeTo({ bearing: m.getBearing() + 25, duration: 400 });
    },
    toggleTilt: () => {
      const m = mapRef.current;
      if (!m) return;
      m.easeTo({ pitch: m.getPitch() > 35 ? 15 : 58, duration: 450 });
    },
    resetView: () => {
      mapRef.current?.flyTo({
        center: [VIZAG_DEFAULT_CENTER.lng, VIZAG_DEFAULT_CENTER.lat],
        zoom: 12.1,
        pitch: 56,
        bearing: -20,
        duration: 900,
      });
    },
  }));

  useEffect(() => {
    const el = containerRef.current;
    if (!el || mapRef.current) return;

    const map = new MapLibreMap({
      container: el,
      style: buildTwinDarkStyle(),
      center: [VIZAG_DEFAULT_CENTER.lng, VIZAG_DEFAULT_CENTER.lat],
      zoom: 12.1,
      pitch: 56,
      bearing: -20,
      maxPitch: 75,
      attributionControl: false,
    });
    mapRef.current = map;
    map.addControl(new AttributionControl({ compact: true }), 'bottom-left');

    map.on('load', () => {
      // Glowing Road Network
      map.addSource('twin-roads', { type: 'geojson', data: VIZAG_GLOW_ROADS });
      map.addLayer({
        id: 'twin-roads-glow',
        type: 'line',
        source: 'twin-roads',
        paint: {
          'line-color': ['match', ['get', 'kind'], 'coastal', '#00F0FF', 'arterial', '#8B5CF6', '#10B981'],
          'line-width': 8,
          'line-opacity': 0.25,
          'line-blur': 4,
        },
      });
      map.addLayer({
        id: 'twin-roads-core',
        type: 'line',
        source: 'twin-roads',
        paint: {
          'line-color': ['match', ['get', 'kind'], 'coastal', '#00F0FF', 'arterial', '#A78BFA', '#10B981'],
          'line-width': 2.5,
          'line-opacity': 0.9,
        },
      });

      // Simulated Traffic & Infrastructure Layer
      map.addLayer({
        id: 'twin-traffic-sim',
        type: 'line',
        source: 'twin-roads',
        layout: { visibility: 'none' },
        paint: {
          'line-color': '#FF4D6D',
          'line-width': 4,
          'line-dasharray': [2, 2],
          'line-opacity': 0.85,
        },
      });

      // Pilot Neighborhood Zones + Pollution/AQI Layer
      const zonesGeoJSON = createPilotCircleGeoJSON(neighborhoods);
      map.addSource('twin-zones', { type: 'geojson', data: zonesGeoJSON });
      map.addLayer({
        id: 'twin-zones-fill',
        type: 'fill',
        source: 'twin-zones',
        paint: { 'fill-color': '#00F0FF', 'fill-opacity': 0.08 },
      });
      map.addLayer({
        id: 'twin-zones-line',
        type: 'line',
        source: 'twin-zones',
        paint: { 'line-color': '#00F0FF', 'line-width': 1.5, 'line-dasharray': [3, 2], 'line-opacity': 0.6 },
      });
      map.addLayer({
        id: 'twin-pollution-aura',
        type: 'fill',
        source: 'twin-zones',
        layout: { visibility: 'none' },
        paint: { 'fill-color': '#8B5CF6', 'fill-opacity': 0.2 },
      });

      // Civic Issue Markers + Clusters
      map.addSource('twin-issues', {
        type: 'geojson',
        data: markersToGeoJSON(markersRef.current),
        cluster: true,
        clusterMaxZoom: 14,
        clusterRadius: 42,
      });

      map.addLayer({
        id: 'twin-clusters',
        type: 'circle',
        source: 'twin-issues',
        filter: ['has', 'point_count'],
        paint: {
          'circle-color': '#8B5CF6',
          'circle-radius': ['step', ['get', 'point_count'], 16, 6, 22, 15, 28],
          'circle-stroke-width': 2,
          'circle-stroke-color': '#00F0FF',
          'circle-opacity': 0.88,
        },
      });
      map.addLayer({
        id: 'twin-cluster-count',
        type: 'symbol',
        source: 'twin-issues',
        filter: ['has', 'point_count'],
        layout: { 'text-field': ['get', 'point_count_abbreviated'], 'text-size': 12 },
        paint: { 'text-color': '#F8FAFC' },
      });
      map.addLayer({
        id: 'twin-issue-halo',
        type: 'circle',
        source: 'twin-issues',
        filter: ['!', ['has', 'point_count']],
        paint: {
          'circle-color': ['get', 'statusColor'],
          'circle-radius': 13,
          'circle-opacity': 0.28,
        },
      });
      map.addLayer({
        id: 'twin-issue-points',
        type: 'circle',
        source: 'twin-issues',
        filter: ['!', ['has', 'point_count']],
        paint: {
          'circle-color': ['get', 'color'],
          'circle-radius': 7,
          'circle-stroke-width': 2,
          'circle-stroke-color': '#040711',
        },
      });

      map.on('click', 'twin-issue-points', (e: MapLayerMouseEvent) => {
        const id = e.features?.[0]?.properties?.id;
        const found = markersRef.current.find((m) => m.id === id);
        if (found) onSelectMarkerRef.current(found);
      });
      map.on('mouseenter', 'twin-issue-points', () => {
        map.getCanvas().style.cursor = 'pointer';
      });
      map.on('mouseleave', 'twin-issue-points', () => {
        map.getCanvas().style.cursor = '';
      });
    });

    // Neighborhood clickable pills
    neighborhoodMarkersRef.current = neighborhoods.map((n) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className =
        'px-2.5 py-1 rounded-full bg-[#060913]/90 border border-[#00F0FF]/45 text-[11px] font-mono-telemetry text-[#F8FAFC] shadow-[0_0_16px_rgba(0,240,255,0.28)] hover:border-[#00F0FF] cursor-pointer';
      btn.textContent = n.name;
      btn.onclick = () => onSelectNeighborhoodRef.current(n.id);
      return new Marker({ element: btn }).setLngLat([n.lng, n.lat]).addTo(map);
    });

    return () => {
      neighborhoodMarkersRef.current.forEach((m) => m.remove());
      neighborhoodMarkersRef.current = [];
      map.remove();
      mapRef.current = null;
    };
  }, [neighborhoods]);

  // Sync markers
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !map.isStyleLoaded()) return;
    const src = map.getSource('twin-issues') as GeoJSONSource | undefined;
    src?.setData(markersToGeoJSON(markers));
  }, [markers]);

  // Sync layer visibility
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !map.isStyleLoaded()) return;
    const setVis = (id: string, on: boolean) => {
      if (map.getLayer(id)) map.setLayoutProperty(id, 'visibility', on ? 'visible' : 'none');
    };
    setVis('twin-clusters', layers.issues);
    setVis('twin-cluster-count', layers.issues);
    setVis('twin-issue-halo', layers.issues);
    setVis('twin-issue-points', layers.issues);
    setVis('twin-traffic-sim', layers.traffic);
    setVis('twin-pollution-aura', layers.pollution);
    setVis('twin-roads-glow', layers.infrastructure || layers.traffic);
  }, [layers]);

  // Smooth flyTo selected neighborhood
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedNeighborhood) return;
    map.flyTo({
      center: [selectedNeighborhood.lng, selectedNeighborhood.lat],
      zoom: 14.0,
      pitch: 60,
      bearing: -16,
      duration: 950,
    });
  }, [selectedNeighborhood]);

  return <div ref={containerRef} className="w-full h-full bg-[#040711]" />;
});
