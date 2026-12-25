import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CloudRain,
  CloudSun,
  Droplets,
  MapPin,
  RefreshCw,
  Wind,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { WeatherIcon } from '@/components/weather/WeatherIcon';
import { useAuth } from '@/contexts/AuthContext';
import { DEMO_WEATHER } from '@/data/dashboardDemoData';
import { useLanguage } from '@/i18n/LanguageContext';
import {
  fetchWeatherForecast,
  type WeatherForecastData,
} from '@/services/weatherService';
import type { RouteId } from '@/types/navigation';
import {
  formatFarmerLocation,
  resolveFarmerGeoLocation,
} from '@/utils/farmerLocation';
import { generateFarmingInsights } from '@/utils/farmingWeatherInsights';

interface WeatherSummaryCardProps {
  onNavigate: (route: RouteId) => void;
}

export function WeatherSummaryCard({ onNavigate }: WeatherSummaryCardProps) {
  const { farmer } = useAuth();
  const { language, t } = useLanguage();

  const savedLocationLabel = formatFarmerLocation(farmer);
  const hasSavedLocation = Boolean(
    savedLocationLabel ||
      (typeof farmer?.latitude === 'number' && typeof farmer?.longitude === 'number')
  );

  const [liveWeather, setLiveWeather] = useState<WeatherForecastData | null>(null);
  const [resolvedName, setResolvedName] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const loadLiveWeather = useCallback(async () => {
    if (!farmer || !hasSavedLocation) {
      setLiveWeather(null);
      setLoadError(null);
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setIsLoading(true);
    setLoadError(null);

    try {
      const geo = await resolveFarmerGeoLocation(farmer, controller.signal);
      if (!geo) {
        setLiveWeather(null);
        setLoadError(t('weather.fetchFailed'));
        return;
      }
      const label =
        savedLocationLabel ||
        [geo.name, geo.region, geo.country].filter(Boolean).join(', ');
      setResolvedName(label);
      const data = await fetchWeatherForecast(
        geo.latitude,
        geo.longitude,
        controller.signal
      );
      setLiveWeather(data);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      setLiveWeather(null);
      setLoadError(
        err instanceof Error && language === 'en'
          ? err.message
          : t('weather.fetchFailed')
      );
    } finally {
      setIsLoading(false);
    }
  }, [farmer, hasSavedLocation, savedLocationLabel, language, t]);

  useEffect(() => {
    void loadLiveWeather();
    return () => {
      abortRef.current?.abort();
    };
  }, [loadLiveWeather]);

  if (hasSavedLocation) {
    const firstInsight = liveWeather
      ? generateFarmingInsights(liveWeather, language)[0]
      : null;

    return (
      <Card className="flex flex-col justify-between bg-gradient-to-br from-surface to-agri-50/40">
        <div>
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-lg font-semibold text-ink-primary">
                  {t('dashboard.weatherCardTitle')}
                </h2>
                <Badge tone="success">{t('weather.badgeLive')}</Badge>
              </div>
              <p className="mt-0.5 flex items-center gap-1 text-xs text-ink-muted truncate">
                <MapPin className="h-3 w-3 shrink-0 text-agri-600" />
                <span className="truncate">{resolvedName || savedLocationLabel}</span>
              </p>
            </div>

            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600 border border-amber-200/70">
              {liveWeather ? (
                <WeatherIcon kind={liveWeather.current.icon} className="h-5 w-5" />
              ) : (
                <CloudSun className="h-5 w-5" />
              )}
            </div>
          </div>

          {isLoading ? (
            <div className="mt-6 flex items-center gap-2 text-xs text-ink-secondary">
              <RefreshCw className="h-4 w-4 animate-spin text-agri-600" />
              <span>{t('weather.loading')}</span>
            </div>
          ) : loadError ? (
            <div className="mt-4 space-y-2.5 rounded-xl border border-red-200 bg-red-50/70 p-3 text-xs text-red-800">
              <div className="flex items-start gap-2">
                <AlertCircle className="h-4 w-4 mt-0.5 shrink-0 text-red-600" />
                <span>{loadError}</span>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void loadLiveWeather()}
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>{t('common.retry')}</span>
              </Button>
            </div>
          ) : liveWeather ? (
            <>
              <div className="mt-4 flex flex-wrap items-baseline gap-3">
                <span className="font-display text-3xl font-bold text-ink-primary">
                  {liveWeather.current.temperatureC.toFixed(1)}°C
                </span>
                <span className="text-sm font-medium text-ink-secondary">
                  {liveWeather.current.conditionLabel} · {t('dashboard.feelsLike')}{' '}
                  {liveWeather.current.apparentTemperatureC.toFixed(1)}°C
                </span>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2.5">
                <div className="rounded-xl bg-surface p-2.5 border border-border-subtle">
                  <div className="flex items-center gap-1.5 text-[11px] text-ink-muted">
                    <Droplets className="h-3.5 w-3.5 text-sky-600" />
                    <span>{t('dashboard.humidity')}</span>
                  </div>
                  <p className="mt-1 font-display text-sm font-semibold text-ink-primary">
                    {liveWeather.current.humidityPercent}%
                  </p>
                </div>

                <div className="rounded-xl bg-surface p-2.5 border border-border-subtle">
                  <div className="flex items-center gap-1.5 text-[11px] text-ink-muted">
                    <CloudRain className="h-3.5 w-3.5 text-sky-600" />
                    <span>{t('dashboard.rainfall')}</span>
                  </div>
                  <p className="mt-1 font-display text-sm font-semibold text-ink-primary">
                    {liveWeather.current.precipitationMm.toFixed(1)} mm
                  </p>
                </div>

                <div className="rounded-xl bg-surface p-2.5 border border-border-subtle">
                  <div className="flex items-center gap-1.5 text-[11px] text-ink-muted">
                    <Wind className="h-3.5 w-3.5 text-agri-600" />
                    <span>{t('dashboard.wind')}</span>
                  </div>
                  <p className="mt-1 font-display text-sm font-semibold text-ink-primary">
                    {liveWeather.current.windSpeedKmh.toFixed(1)} km/h{' '}
                    {liveWeather.current.windDirectionLabel}
                  </p>
                </div>
              </div>

              {firstInsight && (
                <p className="mt-3.5 text-xs text-ink-secondary leading-relaxed">
                  {firstInsight.suggestion}
                </p>
              )}
            </>
          ) : null}
        </div>

        <div className="mt-4 pt-3 border-t border-border-subtle">
          <Button
            variant="outline"
            size="sm"
            className="w-full justify-between"
            onClick={() => onNavigate('weather')}
          >
            <span>{t('dashboard.weatherCheckLive')}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <Card className="flex flex-col justify-between bg-gradient-to-br from-surface to-agri-50/40">
      <div>
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-display text-lg font-semibold text-ink-primary">
                {t('dashboard.weatherCardTitle')}
              </h2>
              <Badge tone="neutral">{t('dashboard.demoData')}</Badge>
            </div>
            <p className="mt-0.5 text-xs text-ink-muted">
              {language === 'hi' ? 'सीहोर, म.प्र. (डेमो)' : DEMO_WEATHER.location}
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
            {language === 'hi' ? 'साफ व हल्का' : DEMO_WEATHER.condition} ·{' '}
            {t('dashboard.feelsLike')} {DEMO_WEATHER.feelsLikeC}°C
          </span>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2.5">
          <div className="rounded-xl bg-surface p-2.5 border border-border-subtle">
            <div className="flex items-center gap-1.5 text-[11px] text-ink-muted">
              <Droplets className="h-3.5 w-3.5 text-sky-600" />
              <span>{t('dashboard.humidity')}</span>
            </div>
            <p className="mt-1 font-display text-sm font-semibold text-ink-primary">
              {DEMO_WEATHER.humidityPercent}%
            </p>
          </div>

          <div className="rounded-xl bg-surface p-2.5 border border-border-subtle">
            <div className="flex items-center gap-1.5 text-[11px] text-ink-muted">
              <CloudRain className="h-3.5 w-3.5 text-sky-600" />
              <span>{t('dashboard.rainfall')}</span>
            </div>
            <p className="mt-1 font-display text-sm font-semibold text-ink-primary">
              {DEMO_WEATHER.rainfallMm} mm
            </p>
          </div>

          <div className="rounded-xl bg-surface p-2.5 border border-border-subtle">
            <div className="flex items-center gap-1.5 text-[11px] text-ink-muted">
              <Wind className="h-3.5 w-3.5 text-agri-600" />
              <span>{t('dashboard.wind')}</span>
            </div>
            <p className="mt-1 font-display text-sm font-semibold text-ink-primary">
              {DEMO_WEATHER.windKmh} km/h {DEMO_WEATHER.windDirection}
            </p>
          </div>
        </div>

        <p className="mt-3.5 text-xs text-ink-secondary leading-relaxed">
          {language === 'hi'
            ? 'हवा हल्की और पत्तियां सूखी हैं — सुबह खेत निरीक्षण के लिए उपयुक्त समय।'
            : DEMO_WEATHER.advisory}
        </p>
      </div>

      <div className="mt-4 pt-3 border-t border-border-subtle">
        <Button
          variant="outline"
          size="sm"
          className="w-full justify-between"
          onClick={() => onNavigate('weather')}
        >
          <span>{t('dashboard.weatherCheckLive')}</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Button>
      </div>
    </Card>
  );
}
