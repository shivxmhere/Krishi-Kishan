import { ArrowRight, CloudRain, CloudSun, Droplets, Wind } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { DEMO_WEATHER } from '@/data/dashboardDemoData';
import type { RouteId } from '@/types/navigation';

interface WeatherSummaryCardProps {
  onNavigate: (route: RouteId) => void;
}

export function WeatherSummaryCard({ onNavigate }: WeatherSummaryCardProps) {
  return (
    <Card className="flex flex-col justify-between bg-gradient-to-br from-surface to-agri-50/40">
      <div>
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-display text-lg font-semibold text-ink-primary">
                Field Weather
              </h2>
              <Badge tone="neutral">Demo Data</Badge>
            </div>
            <p className="mt-0.5 text-xs text-ink-muted">
              {DEMO_WEATHER.location}
            </p>
          </div>

          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600 border border-amber-200/70">
            <CloudSun className="h-5 w-5" />
          </div>
        </div>

        <div className="mt-4 flex items-baseline gap-3">
          <span className="font-display text-3xl font-bold text-ink-primary">
            {DEMO_WEATHER.temperatureC}°C
          </span>
          <span className="text-sm font-medium text-ink-secondary">
            {DEMO_WEATHER.condition} · Feels like {DEMO_WEATHER.feelsLikeC}°C
          </span>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2.5">
          <div className="rounded-xl bg-surface p-2.5 border border-border-subtle">
            <div className="flex items-center gap-1.5 text-[11px] text-ink-muted">
              <Droplets className="h-3.5 w-3.5 text-sky-600" />
              <span>Humidity</span>
            </div>
            <p className="mt-1 font-display text-sm font-semibold text-ink-primary">
              {DEMO_WEATHER.humidityPercent}%
            </p>
          </div>

          <div className="rounded-xl bg-surface p-2.5 border border-border-subtle">
            <div className="flex items-center gap-1.5 text-[11px] text-ink-muted">
              <CloudRain className="h-3.5 w-3.5 text-sky-600" />
              <span>Rainfall</span>
            </div>
            <p className="mt-1 font-display text-sm font-semibold text-ink-primary">
              {DEMO_WEATHER.rainfallMm} mm
            </p>
          </div>

          <div className="rounded-xl bg-surface p-2.5 border border-border-subtle">
            <div className="flex items-center gap-1.5 text-[11px] text-ink-muted">
              <Wind className="h-3.5 w-3.5 text-agri-600" />
              <span>Wind</span>
            </div>
            <p className="mt-1 font-display text-sm font-semibold text-ink-primary">
              {DEMO_WEATHER.windKmh} km/h {DEMO_WEATHER.windDirection}
            </p>
          </div>
        </div>

        <p className="mt-3.5 text-xs text-ink-secondary leading-relaxed">
          {DEMO_WEATHER.advisory}
        </p>
      </div>

      <div className="mt-4 pt-3 border-t border-border-subtle">
        <Button
          variant="outline"
          size="sm"
          className="w-full justify-between"
          onClick={() => onNavigate('weather')}
        >
          <span>Check Live Local Weather</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Button>
      </div>
    </Card>
  );
}
