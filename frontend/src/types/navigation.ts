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
    subtitle: 'Hyper-local forecasts & spray windows (Coming Soon)',
  },
  market: {
    id: 'market',
    title: 'Market Intelligence',
    subtitle: 'Mandi prices & demand trends (Coming Soon)',
  },
  'farmer-connect': {
    id: 'farmer-connect',
    title: 'Farmer Connect',
    subtitle: 'Local farmer community & advisories (Coming Soon)',
  },
  architecture: {
    id: 'architecture',
    title: 'System Status & Architecture',
    subtitle: 'Backend health probe and platform blueprint',
  },
};
