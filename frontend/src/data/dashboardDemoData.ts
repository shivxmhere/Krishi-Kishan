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
  titleHi: string;
  detail: string;
  detailHi: string;
  timeAgo: string;
  timeAgoHi: string;
  unread: boolean;
}

export interface ActivityDemoItem {
  id: string;
  title: string;
  titleHi: string;
  plot: string;
  plotHi: string;
  timestamp: string;
  timestampHi: string;
}

export interface ReminderDemoItem {
  id: string;
  title: string;
  titleHi: string;
  dueLabel: string;
  dueLabelHi: string;
  priority: 'High' | 'Normal';
  completed: boolean;
}

export interface InsightDemoItem {
  id: string;
  title: string;
  titleHi: string;
  summary: string;
  summaryHi: string;
  tag: string;
  tagHi: string;
}

export interface ModulePlaceholderSpec {
  id: 'crop-doctor' | 'krishi-ai' | 'weather' | 'market' | 'farmer-connect';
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
    titleHi: 'चना खेत नमी जांच',
    detail: 'Sample reminder: Verify topsoil moisture before flowering stage.',
    detailHi: 'नमूना अनुस्मारक: फूल आने से पहले ऊपरी मिट्टी की नमी जांचें।',
    timeAgo: '1h ago',
    timeAgoHi: '1 घंटे पहले',
    unread: true,
  },
  {
    id: 'n2',
    title: 'Rabi irrigation window',
    titleHi: 'रबी सिंचाई समय',
    detail: 'Sample alert: Morning hours (6–9 AM) have minimal evaporation loss.',
    detailHi: 'नमूना सूचना: सुबह 6–9 बजे सिंचाई करने से वाष्पीकरण कम होता है।',
    timeAgo: '4h ago',
    timeAgoHi: '4 घंटे पहले',
    unread: true,
  },
  {
    id: 'n3',
    title: 'Platform foundation active',
    titleHi: 'प्लेटफ़ॉर्म सक्रिय है',
    detail: 'Krishi-Kishan backend health endpoint is ready for module integration.',
    detailHi: 'कृषि-किशन बैकएंड सेवा उपयोग के लिए तैयार है।',
    timeAgo: 'Today',
    timeAgoHi: 'आज',
    unread: false,
  },
];

export const DEMO_ACTIVITIES: ActivityDemoItem[] = [
  {
    id: 'a1',
    title: 'Logged first irrigation cycle',
    titleHi: 'पहली सिंचाई दर्ज की गई',
    plot: 'Wheat · North Plot',
    plotHi: 'गेहूं · उत्तरी खेत',
    timestamp: 'Yesterday, 7:30 AM',
    timestampHi: 'कल, सुबह 7:30',
  },
  {
    id: 'a2',
    title: 'Completed border weed clearing',
    titleHi: 'मेड़ की निराई-गुड़ाई पूरी हुई',
    plot: 'Chickpea · East Plot',
    plotHi: 'चना · पूर्वी खेत',
    timestamp: '2 days ago',
    timestampHi: '2 दिन पहले',
  },
  {
    id: 'a3',
    title: 'Recorded seed variety & sowing date',
    titleHi: 'बीज किस्म और बुवाई तिथि दर्ज की',
    plot: 'Mustard · South Strip',
    plotHi: 'सरसों · दक्षिणी पट्टी',
    timestamp: '5 days ago',
    timestampHi: '5 दिन पहले',
  },
];

export const INITIAL_DEMO_REMINDERS: ReminderDemoItem[] = [
  {
    id: 'r1',
    title: 'Check wheat tillering density across North Plot',
    titleHi: 'उत्तरी खेत में गेहूं के कल्लों की जांच करें',
    dueLabel: 'Today',
    dueLabelHi: 'आज',
    priority: 'High',
    completed: false,
  },
  {
    id: 'r2',
    title: 'Inspect chickpea leaves for early wilt signs',
    titleHi: 'चने की पत्तियों में उकठा रोग के शुरुआती लक्षण देखें',
    dueLabel: 'Tomorrow',
    dueLabelHi: 'कल',
    priority: 'High',
    completed: false,
  },
  {
    id: 'r3',
    title: 'Clean drip/sprinkler filter before next irrigation',
    titleHi: 'अगली सिंचाई से पहले ड्रिप/स्प्रिंकलर फ़िल्टर साफ़ करें',
    dueLabel: 'In 3 days',
    dueLabelHi: '3 दिन में',
    priority: 'Normal',
    completed: true,
  },
];

export const DEMO_INSIGHTS: InsightDemoItem[] = [
  {
    id: 'i1',
    title: 'Irrigate at Crown Root Initiation',
    titleHi: 'कल्ले निकलते समय सिंचाई करें',
    summary:
      'For Rabi wheat, timely irrigation 21–25 days after sowing supports stronger tillering and root establishment.',
    summaryHi:
      'रबी गेहूं में बुवाई के 21–25 दिन बाद समय पर सिंचाई करने से जड़ें मजबूत होती हैं और कल्ले अच्छे निकलते हैं।',
    tag: 'Water Management',
    tagHi: 'जल प्रबंधन',
  },
  {
    id: 'i2',
    title: 'Morning Scouting Reduces Pest Spread',
    titleHi: 'सुबह खेत देखने से कीट नियंत्रण आसान होता है',
    summary:
      'Checking mustard borders early in the morning helps spot aphid colonies before they spread inward.',
    summaryHi:
      'सुबह के समय सरसों की मेड़ों की जांच करने से माहू (चेपा) कीट को फैलने से पहले पहचाना जा सकता है।',
    tag: 'Crop Protection',
    tagHi: 'फसल सुरक्षा',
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
