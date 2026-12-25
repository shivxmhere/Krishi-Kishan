import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSun,
  Sun,
} from 'lucide-react';
import type { WeatherIconKind } from '@/utils/weatherCodeMap';

interface WeatherIconProps {
  kind: WeatherIconKind;
  className?: string;
}

export function WeatherIcon({ kind, className = 'h-5 w-5' }: WeatherIconProps) {
  switch (kind) {
    case 'sun':
      return <Sun className={`text-amber-500 ${className}`} />;
    case 'partly-cloudy':
      return <CloudSun className={`text-amber-500 ${className}`} />;
    case 'cloud':
      return <Cloud className={`text-slate-500 ${className}`} />;
    case 'fog':
      return <CloudFog className={`text-slate-500 ${className}`} />;
    case 'drizzle':
      return <CloudDrizzle className={`text-sky-600 ${className}`} />;
    case 'rain':
      return <CloudRain className={`text-sky-600 ${className}`} />;
    case 'storm':
      return <CloudLightning className={`text-amber-600 ${className}`} />;
  }
}
