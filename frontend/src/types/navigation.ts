export type RouteId =
  | 'dashboard'
  | 'crop-doctor'
  | 'krishi-ai'
  | 'weather'
  | 'market'
  | 'crop-calculator'
  | 'farmer-connect'
  | 'profile'
  | 'login'
  | 'register'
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
    subtitle: 'Your farms, crops, weather, and quick tools',
  },
  'crop-doctor': {
    id: 'crop-doctor',
    title: 'AI Crop Doctor',
    subtitle: 'Backend AI crop photo & symptom analysis',
  },
  'krishi-ai': {
    id: 'krishi-ai',
    title: 'Krishi AI Assistant',
    subtitle: 'Backend AI agricultural guidance assistant',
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
  'crop-calculator': {
    id: 'crop-calculator',
    title: 'Crop Calculator',
    subtitle: 'Cultivation cost, seed, fertilizer, yield, and profit planner',
  },
  'farmer-connect': {
    id: 'farmer-connect',
    title: 'Farmer Connect',
    subtitle: 'Publish harvest produce and manage buyer enquiries',
  },
  profile: {
    id: 'profile',
    title: 'Profile & Farms',
    subtitle: 'Manage your farmer account, farms, and crops',
  },
  login: {
    id: 'login',
    title: 'Sign In',
    subtitle: 'Access your Krishi-Kishan farmer account',
  },
  register: {
    id: 'register',
    title: 'Create Account',
    subtitle: 'Register a new Krishi-Kishan farmer account',
  },
  architecture: {
    id: 'architecture',
    title: 'System Status & Architecture',
    subtitle: 'Backend health probe and platform blueprint',
  },
};
