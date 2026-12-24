export type AccentTone = 'cyan' | 'violet' | 'green' | 'coral' | 'amber';

export interface NavItem {
  id: string;
  label: string;
  href: string;
}

export interface NeighborhoodDemo {
  id: string;
  name: string;
  zone: string;
  coordinates: string;
  healthScore: number;
  activeReports: number;
  resolvedReports: number;
  aqiLabel: string;
  aqiValue: number;
  dominantSignal: string;
  tone: AccentTone;
  summary: string;
}

export interface IntelligenceMetric {
  id: string;
  title: string;
  value: string;
  unit?: string;
  subtitle: string;
  trend: string;
  tone: AccentTone;
  iconName: 'activity' | 'cloud' | 'wind' | 'alert' | 'users';
}

export interface PulseFeature {
  id: string;
  title: string;
  tagline: string;
  description: string;
  phaseTag: string;
  tone: AccentTone;
  iconName: 'compass' | 'radar' | 'camera' | 'clock' | 'flag' | 'sparkles';
}

export interface TimeMachineEra {
  year: string;
  label: string;
  headline: string;
  description: string;
  metrics: { label: string; value: string }[];
}

export interface CommunityMission {
  id: string;
  title: string;
  neighborhood: string;
  participants: number;
  progress: number;
  rewardTag: string;
  tone: AccentTone;
}

export interface DemoReportStep {
  id: string;
  title: string;
  category: string;
  location: string;
  status: 'pending' | 'verified' | 'in_progress' | 'resolved';
  upvotes: number;
  timestamp: string;
}

export type IssueCategory =
  | 'road'
  | 'sanitation'
  | 'water'
  | 'lighting'
  | 'traffic'
  | 'infrastructure'
  | 'environment';

export type IssueStatus = 'pending' | 'verified' | 'in_progress' | 'resolved';

export interface PilotNeighborhood {
  id: string;
  name: string;
  zoneLabel: string;
  lat: number;
  lng: number;
  radiusMeters: number;
  healthScore: number;
  description: string;
  tone: AccentTone;
  sceneOffset: [number, number];
}

export interface DemoCivicMarker {
  id: string;
  neighborhoodId: string;
  title: string;
  description: string;
  category: IssueCategory;
  status: IssueStatus;
  severity: 'low' | 'medium' | 'high';
  lat: number;
  lng: number;
  upvotes: number;
  reportedAt: string;
  isDemo: true;
}

export interface MapLayerVisibility {
  markers: boolean;
  heatmap: boolean;
  pilotZones: boolean;
  environmentPlaceholder: boolean;
  trafficPlaceholder: boolean;
}
