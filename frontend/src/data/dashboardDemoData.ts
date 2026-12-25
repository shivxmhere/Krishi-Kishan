import type { RouteId } from '@/types/navigation';

export interface FarmerProfileDemo {
  name: string;
  initials: string;
  location: string;
  farmSize: string;
  primarySeason: string;
  greetingNote: string;
}

export interface CropDemoItem {
  id: string;
  name: string;
  variety: string;
  area: string;
  stage: string;
  status: 'Healthy' | 'Needs Attention' | 'Optimal';
  nextStep: string;
}

export interface WeatherDemoData {
  location: string;
  condition: string;
  temperatureC: number;
  feelsLikeC: number;
  humidityPercent: number;
  rainfallMm: number;
  windKmh: number;
  windDirection: string;
  advisory: string;
}

export interface NotificationDemoItem {
  id: string;
  title: string;
  detail: string;
  timeAgo: string;
  unread: boolean;
}

export interface ActivityDemoItem {
  id: string;
  title: string;
  plot: string;
  timestamp: string;
}

export interface ReminderDemoItem {
  id: string;
  title: string;
  dueLabel: string;
  priority: 'High' | 'Normal';
  completed: boolean;
}

export interface InsightDemoItem {
  id: string;
  title: string;
  summary: string;
  tag: string;
}

export interface ModulePlaceholderSpec {
  id: Exclude<RouteId, 'dashboard' | 'architecture'>;
  name: string;
  tagline: string;
  description: string;
  plannedCapabilities: string[];
}

export const DEMO_FARMER_PROFILE: FarmerProfileDemo = {
  name: 'Ramesh Patel',
  initials: 'RP',
  location: 'Sehore, Madhya Pradesh',
  farmSize: '4.5 Acres · Irrigated',
  primarySeason: 'Rabi Season',
  greetingNote:
    'Your wheat and chickpea plots are in active growth. Morning conditions are steady for routine field inspection.',
};

export const DEMO_CROPS: CropDemoItem[] = [
  {
    id: 'wheat',
    name: 'Wheat',
    variety: 'HD-2967',
    area: '2.5 Acres',
    stage: 'Crown Root / Tillering',
    status: 'Healthy',
    nextStep: 'Schedule light irrigation in 3 days',
  },
  {
    id: 'chickpea',
    name: 'Chickpea (Chana)',
    variety: 'JG-11',
    area: '1.2 Acres',
    stage: 'Pre-Flowering',
    status: 'Needs Attention',
    nextStep: 'Inspect lower leaves for moisture stress',
  },
  {
    id: 'mustard',
    name: 'Mustard',
    variety: 'Pusa Bold',
    area: '0.8 Acres',
    stage: 'Vegetative Growth',
    status: 'Optimal',
    nextStep: 'Monitor for aphids along field borders',
  },
];

export const DEMO_WEATHER: WeatherDemoData = {
  location: 'Sehore, MP (Demo)',
  condition: 'Clear & Mild',
  temperatureC: 24,
  feelsLikeC: 25,
  humidityPercent: 58,
  rainfallMm: 0,
  windKmh: 11,
  windDirection: 'NE',
  advisory: 'Low wind and dry foliage — suitable window for morning field scouting.',
};

export const INITIAL_DEMO_NOTIFICATIONS: NotificationDemoItem[] = [
  {
    id: 'n1',
    title: 'Chickpea plot moisture check',
    detail: 'Sample reminder: Verify topsoil moisture before flowering stage.',
    timeAgo: '1h ago',
    unread: true,
  },
  {
    id: 'n2',
    title: 'Rabi irrigation window',
    detail: 'Sample alert: Morning hours (6–9 AM) have minimal evaporation loss.',
    timeAgo: '4h ago',
    unread: true,
  },
  {
    id: 'n3',
    title: 'Platform foundation active',
    detail: 'Krishi-Kishan backend health endpoint is ready for module integration.',
    timeAgo: 'Today',
    unread: false,
  },
];

export const DEMO_ACTIVITIES: ActivityDemoItem[] = [
  {
    id: 'a1',
    title: 'Logged first irrigation cycle',
    plot: 'Wheat · North Plot',
    timestamp: 'Yesterday, 7:30 AM',
  },
  {
    id: 'a2',
    title: 'Completed border weed clearing',
    plot: 'Chickpea · East Plot',
    timestamp: '2 days ago',
  },
  {
    id: 'a3',
    title: 'Recorded seed variety & sowing date',
    plot: 'Mustard · South Strip',
    timestamp: '5 days ago',
  },
];

export const INITIAL_DEMO_REMINDERS: ReminderDemoItem[] = [
  {
    id: 'r1',
    title: 'Check wheat tillering density across North Plot',
    dueLabel: 'Today',
    priority: 'High',
    completed: false,
  },
  {
    id: 'r2',
    title: 'Inspect chickpea leaves for early wilt signs',
    dueLabel: 'Tomorrow',
    priority: 'High',
    completed: false,
  },
  {
    id: 'r3',
    title: 'Clean drip/sprinkler filter before next irrigation',
    dueLabel: 'In 3 days',
    priority: 'Normal',
    completed: true,
  },
];

export const DEMO_INSIGHTS: InsightDemoItem[] = [
  {
    id: 'i1',
    title: 'Irrigate at Crown Root Initiation',
    summary:
      'For Rabi wheat, timely irrigation 21–25 days after sowing supports stronger tillering and root establishment.',
    tag: 'Water Management',
  },
  {
    id: 'i2',
    title: 'Morning Scouting Reduces Pest Spread',
    summary:
      'Checking mustard borders early in the morning helps spot aphid colonies before they spread inward.',
    tag: 'Crop Protection',
  },
];

export const MODULE_PLACEHOLDERS: Record<
  ModulePlaceholderSpec['id'],
  ModulePlaceholderSpec
> = {
  'crop-doctor': {
    id: 'crop-doctor',
    name: 'AI Crop Doctor',
    tagline: 'Visual leaf diagnostics & treatment guidance',
    description:
      'This module will let farmers capture or upload crop leaf photos for structured disease screening and safe, step-by-step management recommendations.',
    plannedCapabilities: [
      'Guided leaf photo capture with quality checks',
      'Crop-specific symptom screening via backend API',
      'Actionable preventive & treatment checklist',
    ],
  },
  'krishi-ai': {
    id: 'krishi-ai',
    name: 'Ask Krishi AI',
    tagline: 'Practical, farmer-friendly agricultural Q&A',
    description:
      'A dedicated advisory assistant for answering seasonal crop, soil, fertilizer, and irrigation questions in clear, everyday language.',
    plannedCapabilities: [
      'Context-aware answers tailored to crop and stage',
      'Simple language support for everyday farmers',
      'Server-side AI orchestration with zero exposed keys',
    ],
  },
  weather: {
    id: 'weather',
    name: 'Weather Intelligence',
    tagline: 'Hyper-local forecasts & field spray windows',
    description:
      'Live meteorological data integrated on the backend to provide accurate rainfall, humidity, wind, and spray-window advisories for your pin code.',
    plannedCapabilities: [
      'Live 7-day forecast for your exact farm location',
      'Rain and high-wind alerts before spraying',
      'Soil moisture and evapotranspiration guidance',
    ],
  },
  market: {
    id: 'market',
    name: 'Market Intelligence',
    tagline: 'Authentic mandi prices & arrival trends',
    description:
      'Real-time mandi price feeds and historical comparison charts so farmers can choose the best market and timing for their harvest.',
    plannedCapabilities: [
      'Live nearby mandi modal, min, and max prices',
      'Commodity price movement over 7–30 days',
      'Transport-aware market comparison',
    ],
  },
  'farmer-connect': {
    id: 'farmer-connect',
    name: 'Farmer Connect',
    tagline: 'Community knowledge & local agri-updates',
    description:
      'A structured space for sharing verified regional advisories, cooperative updates, and peer-to-peer farming experiences.',
    plannedCapabilities: [
      'District-level crop health & pest alerts',
      'Verified expert Q&A threads',
      'Local FPO and Krishi Vigyan Kendra updates',
    ],
  },
};
