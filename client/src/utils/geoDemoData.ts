import type {
  DemoCivicMarker,
  IssueCategory,
  IssueStatus,
  PilotNeighborhood,
} from '../types/pulse';

export const VIZAG_DEFAULT_CENTER = {
  lng: 83.2985,
  lat: 17.7215,
  zoom: 11.6,
  pitch: 42,
  bearing: -12,
};

export const ISSUE_CATEGORY_META: Record<
  IssueCategory,
  { label: string; color: string; shortLabel: string }
> = {
  road: { label: 'Road Issues', shortLabel: 'Road', color: '#FF4D6D' },
  sanitation: { label: 'Garbage & Sanitation', shortLabel: 'Sanitation', color: '#F59E0B' },
  water: { label: 'Water Problems', shortLabel: 'Water', color: '#38BDF8' },
  lighting: { label: 'Street Lighting', shortLabel: 'Lighting', color: '#00F0FF' },
  traffic: { label: 'Traffic Issues', shortLabel: 'Traffic', color: '#A855F7' },
  infrastructure: {
    label: 'Public Infrastructure',
    shortLabel: 'Infrastructure',
    color: '#8B5CF6',
  },
  environment: {
    label: 'Environmental Concerns',
    shortLabel: 'Environment',
    color: '#10B981',
  },
};

export const ISSUE_STATUS_META: Record<
  IssueStatus,
  { label: string; color: string; bgClass: string }
> = {
  pending: {
    label: 'Pending',
    color: '#F59E0B',
    bgClass: 'bg-[#F59E0B]/15 text-[#F59E0B]',
  },
  verified: {
    label: 'Verified',
    color: '#00F0FF',
    bgClass: 'bg-[#00F0FF]/15 text-[#00F0FF]',
  },
  in_progress: {
    label: 'In Progress',
    color: '#8B5CF6',
    bgClass: 'bg-[#8B5CF6]/15 text-[#C4B5FD]',
  },
  resolved: {
    label: 'Resolved',
    color: '#10B981',
    bgClass: 'bg-[#10B981]/15 text-[#10B981]',
  },
};

/**
 * Pilot exploration areas in Visakhapatnam (not official administrative boundaries).
 */
export const PILOT_NEIGHBORHOODS: PilotNeighborhood[] = [
  {
    id: 'rk-beach',
    name: 'RK Beach',
    zoneLabel: 'Pilot Coastal Corridor',
    lat: 17.7143,
    lng: 83.3237,
    radiusMeters: 950,
    healthScore: 84,
    description:
      'High-footfall coastal promenade tracked for public lighting, coastal sanitation, and pedestrian safety.',
    tone: 'cyan',
    sceneOffset: [5.5, 2.5],
  },
  {
    id: 'mvp-colony',
    name: 'MVP Colony',
    zoneLabel: 'Pilot Residential Sector',
    lat: 17.7413,
    lng: 83.3344,
    radiusMeters: 1100,
    healthScore: 79,
    description:
      'Dense residential neighborhood with active community reporting around drainage, roads, and street lighting.',
    tone: 'violet',
    sceneOffset: [6.2, -4.5],
  },
  {
    id: 'dwaraka-nagar',
    name: 'Dwaraka Nagar',
    zoneLabel: 'Pilot Commercial Hub',
    lat: 17.7294,
    lng: 83.3075,
    radiusMeters: 950,
    healthScore: 75,
    description:
      'Central transit and commercial district monitored for traffic flow, pedestrian crossings, and infrastructure.',
    tone: 'amber',
    sceneOffset: [0.5, -1.5],
  },
  {
    id: 'gajuwaka',
    name: 'Gajuwaka',
    zoneLabel: 'Pilot Industrial & Transit Corridor',
    lat: 17.6905,
    lng: 83.2096,
    radiusMeters: 1400,
    healthScore: 68,
    description:
      'Major southern transit and industrial belt prioritized for air-quality awareness, road surface, and traffic alerts.',
    tone: 'coral',
    sceneOffset: [-7.5, 4.8],
  },
  {
    id: 'beach-road',
    name: 'Beach Road',
    zoneLabel: 'Pilot Scenic Waterfront Stretch',
    lat: 17.724,
    lng: 83.3315,
    radiusMeters: 1000,
    healthScore: 86,
    description:
      'Waterfront arterial stretch between RK Beach and Rushikonda corridor tracked for coastal environment and lighting.',
    tone: 'green',
    sceneOffset: [7.2, -0.8],
  },
];

/**
 * Clearly labeled demonstration civic issue markers for Phase 3 UI/UX & spatial testing.
 * Real citizen reports will replace these in Phases 4 & 5.
 */
export const DEMO_CIVIC_MARKERS: DemoCivicMarker[] = [
  {
    id: 'demo-1',
    neighborhoodId: 'rk-beach',
    title: 'Promenade LED Pole Outage (Demo)',
    description: 'Demonstration marker: Two coastal walkway lamp posts reported dim near Kali Temple stretch.',
    category: 'lighting',
    status: 'verified',
    severity: 'medium',
    lat: 17.7138,
    lng: 83.3228,
    upvotes: 34,
    reportedAt: 'Demo · 18m ago',
    isDemo: true,
  },
  {
    id: 'demo-2',
    neighborhoodId: 'rk-beach',
    title: 'Beachfront Bin Overflow (Demo)',
    description: 'Demonstration marker: Evening crowd waste bin clearance needed near Submarine Museum.',
    category: 'sanitation',
    status: 'in_progress',
    severity: 'medium',
    lat: 17.7171,
    lng: 83.3264,
    upvotes: 22,
    reportedAt: 'Demo · 1h ago',
    isDemo: true,
  },
  {
    id: 'demo-3',
    neighborhoodId: 'rk-beach',
    title: 'Coastal Erosion Barrier Check (Demo)',
    description: 'Demonstration marker: Protective walkway railing inspection requested along sea wall.',
    category: 'environment',
    status: 'resolved',
    severity: 'low',
    lat: 17.7115,
    lng: 83.3202,
    upvotes: 41,
    reportedAt: 'Demo · 1d ago',
    isDemo: true,
  },
  {
    id: 'demo-4',
    neighborhoodId: 'mvp-colony',
    title: 'Sector 4 Stormwater Grate Blockage (Demo)',
    description: 'Demonstration marker: Silt accumulation slowing drainage near Sector 4 junction.',
    category: 'water',
    status: 'in_progress',
    severity: 'high',
    lat: 17.7426,
    lng: 83.3358,
    upvotes: 51,
    reportedAt: 'Demo · 2h ago',
    isDemo: true,
  },
  {
    id: 'demo-5',
    neighborhoodId: 'mvp-colony',
    title: 'Resurfaced Patch Settling (Demo)',
    description: 'Demonstration marker: Minor road depression near Rythu Bazaar approach lane.',
    category: 'road',
    status: 'verified',
    severity: 'medium',
    lat: 17.7392,
    lng: 83.3312,
    upvotes: 27,
    reportedAt: 'Demo · 5h ago',
    isDemo: true,
  },
  {
    id: 'demo-6',
    neighborhoodId: 'mvp-colony',
    title: 'Park Footpath Curb Repair (Demo)',
    description: 'Demonstration marker: Damaged concrete curb along neighborhood walking track.',
    category: 'infrastructure',
    status: 'pending',
    severity: 'low',
    lat: 17.7441,
    lng: 83.3324,
    upvotes: 14,
    reportedAt: 'Demo · 6h ago',
    isDemo: true,
  },
  {
    id: 'demo-7',
    neighborhoodId: 'dwaraka-nagar',
    title: 'Signal Timing Bottleneck (Demo)',
    description: 'Demonstration marker: Peak-hour pedestrian green phase too short at main bus complex junction.',
    category: 'traffic',
    status: 'verified',
    severity: 'high',
    lat: 17.7289,
    lng: 83.3069,
    upvotes: 63,
    reportedAt: 'Demo · 45m ago',
    isDemo: true,
  },
  {
    id: 'demo-8',
    neighborhoodId: 'dwaraka-nagar',
    title: 'Bus Shelter Roof Panel Loose (Demo)',
    description: 'Demonstration marker: Public transit shelter shade panel needs fastening.',
    category: 'infrastructure',
    status: 'in_progress',
    severity: 'medium',
    lat: 17.7312,
    lng: 83.3091,
    upvotes: 19,
    reportedAt: 'Demo · 3h ago',
    isDemo: true,
  },
  {
    id: 'demo-9',
    neighborhoodId: 'dwaraka-nagar',
    title: 'Lane Feeder Pothole (Demo)',
    description: 'Demonstration marker: Pothole forming near commercial lane turn-off.',
    category: 'road',
    status: 'pending',
    severity: 'medium',
    lat: 17.7271,
    lng: 83.3048,
    upvotes: 16,
    reportedAt: 'Demo · 7h ago',
    isDemo: true,
  },
  {
    id: 'demo-10',
    neighborhoodId: 'gajuwaka',
    title: 'Highway Junction Pothole Cluster (Demo)',
    description: 'Demonstration marker: Heavy vehicle wear causing uneven asphalt near Gajuwaka depot.',
    category: 'road',
    status: 'verified',
    severity: 'high',
    lat: 17.6914,
    lng: 83.2108,
    upvotes: 74,
    reportedAt: 'Demo · 30m ago',
    isDemo: true,
  },
  {
    id: 'demo-11',
    neighborhoodId: 'gajuwaka',
    title: 'Particulate Dust Hotspot Alert (Demo)',
    description: 'Demonstration marker: Elevated roadside dust reported along industrial feeder road.',
    category: 'environment',
    status: 'verified',
    severity: 'high',
    lat: 17.6882,
    lng: 83.2061,
    upvotes: 48,
    reportedAt: 'Demo · 2h ago',
    isDemo: true,
  },
  {
    id: 'demo-12',
    neighborhoodId: 'gajuwaka',
    title: 'Water Pipeline Valve Leak (Demo)',
    description: 'Demonstration marker: Minor steady leak around roadside supply valve.',
    category: 'water',
    status: 'pending',
    severity: 'medium',
    lat: 17.6935,
    lng: 83.2134,
    upvotes: 29,
    reportedAt: 'Demo · 4h ago',
    isDemo: true,
  },
  {
    id: 'demo-13',
    neighborhoodId: 'gajuwaka',
    title: 'Freight Corridor Signal Sync (Demo)',
    description: 'Demonstration marker: Heavy-vehicle turning queue backing up during evening shift.',
    category: 'traffic',
    status: 'in_progress',
    severity: 'high',
    lat: 17.6897,
    lng: 83.2145,
    upvotes: 38,
    reportedAt: 'Demo · 5h ago',
    isDemo: true,
  },
  {
    id: 'demo-14',
    neighborhoodId: 'beach-road',
    title: 'Coastal Cycle Track Lighting (Demo)',
    description: 'Demonstration marker: Solar bollard lights dimmed along Beach Road stretch.',
    category: 'lighting',
    status: 'resolved',
    severity: 'low',
    lat: 17.7252,
    lng: 83.3324,
    upvotes: 45,
    reportedAt: 'Demo · 1d ago',
    isDemo: true,
  },
  {
    id: 'demo-15',
    neighborhoodId: 'beach-road',
    title: 'Beachfront Plastic Debris Cleanup (Demo)',
    description: 'Demonstration marker: Post-tide litter flagged for morning community drive.',
    category: 'sanitation',
    status: 'verified',
    severity: 'medium',
    lat: 17.7224,
    lng: 83.3301,
    upvotes: 37,
    reportedAt: 'Demo · 3h ago',
    isDemo: true,
  },
];

/**
 * Generates an approximate circular GeoJSON polygon (not an official boundary)
 * for highlighting a pilot exploration area on MapLibre.
 */
export function createPilotCircleGeoJSON(
  neighborhoods: PilotNeighborhood[]
): GeoJSON.FeatureCollection<GeoJSON.Polygon> {
  const steps = 36;
  const features: GeoJSON.Feature<GeoJSON.Polygon>[] = neighborhoods.map((n) => {
    const coords: [number, number][] = [];
    const earthRadius = 6378137;
    const latRad = (n.lat * Math.PI) / 180;
    const dLat = n.radiusMeters / earthRadius;
    const dLng = n.radiusMeters / (earthRadius * Math.cos(latRad));

    for (let i = 0; i <= steps; i++) {
      const theta = (i / steps) * 2 * Math.PI;
      const pLat = n.lat + (dLat * Math.sin(theta) * 180) / Math.PI;
      const pLng = n.lng + (dLng * Math.cos(theta) * 180) / Math.PI;
      coords.push([pLng, pLat]);
    }

    return {
      type: 'Feature',
      properties: {
        id: n.id,
        name: n.name,
        healthScore: n.healthScore,
      },
      geometry: {
        type: 'Polygon',
        coordinates: [coords],
      },
    };
  });

  return {
    type: 'FeatureCollection',
    features,
  };
}
