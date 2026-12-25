export type RouteId =
  | 'dashboard'
  | 'crop-doctor'
  | 'krishi-ai'
  | 'weather'
  | 'market'
  | 'farmer-connect'
  | 'architecture';

export interface RouteMeta {
  id: RouteId;
  title: string;
  subtitle: string;
}

export const ROUTE_META: Record<RouteId, RouteMeta> = {
  dashboard: {
    id: 'dashboard',
    title: 'Farmer Dashboard',
    subtitle: 'Daily field overview, crop health, and seasonal reminders',
  },
  'crop-doctor': {
    id: 'crop-doctor',
    title: 'AI Crop Doctor',
    subtitle: 'Upload crop photos and describe symptoms (Demo Mode)',
  },
  'krishi-ai': {
    id: 'krishi-ai',
    title: 'Krishi AI Assistant',
    subtitle: 'Ask farming questions with structured local guidance (Demo Mode)',
  },
  weather: {
    id: 'weather',
    title: 'Weather Intelligence',
    subtitle: 'Live Open-Meteo forecasts & farming insights',
  },
  market: {
    id: 'market',
    title: 'Market Intelligence',
    subtitle: 'Daily AGMARKNET wholesale mandi prices (₹/quintal)',
  },
  'farmer-connect': {
    id: 'farmer-connect',
    title: 'Farmer Connect',
    subtitle: 'Publish harvest produce and manage buyer enquiries',
  },
  architecture: {
    id: 'architecture',
    title: 'System Status & Architecture',
    subtitle: 'Backend health probe and platform blueprint',
  },
};
