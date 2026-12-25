import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Cloud,
  CloudRain,
  CloudSun,
  Compass,
  Droplets,
  Lightbulb,
  MapPin,
  Navigation,
  RefreshCw,
  Search,
  Sunrise,
  Sunset,
  Wind,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { WeatherIcon } from '@/components/weather/WeatherIcon';
import { useAuth } from '@/contexts/AuthContext';
import {
  fetchWeatherForecast,
  formatHourLabel,
  reverseResolveLocationName,
  searchLocations,
  type GeoLocationOption,
  type WeatherForecastData,
} from '@/services/weatherService';
import type { RouteId } from '@/types/navigation';
import { resolveFarmerGeoLocation } from '@/utils/farmerLocation';
import { generateFarmingInsights } from '@/utils/farmingWeatherInsights';
import { useLanguage } from '@/i18n/LanguageContext';
import { cn } from '@/utils/cn';

interface WeatherPageProps {
  onNavigate: (route: RouteId) => void;
}

export function WeatherPage({ onNavigate }: WeatherPageProps) {
  const { farmer } = useAuth();
  const { language, t } = useLanguage();
  const searchInputId = useId();
  const autoLoadedFarmerRef = useRef<number | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<GeoLocationOption[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  const [selectedLocation, setSelectedLocation] =
    useState<GeoLocationOption | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);

  const [weather, setWeather] = useState<WeatherForecastData | null>(null);
  const [isLoadingWeather, setIsLoadingWeather] = useState(false);
  const [weatherError, setWeatherError] = useState<string | null>(null);

  const searchAbortRef = useRef<AbortController | null>(null);
  const forecastAbortRef = useRef<AbortController | null>(null);
  const forecastRequestSeq = useRef(0);
  const searchRequestSeq = useRef(0);

  useEffect(() => {
    return () => {
      searchAbortRef.current?.abort();
      forecastAbortRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    if (!farmer || selectedLocation || autoLoadedFarmerRef.current === farmer.id) {
      return;
    }
    let cancelled = false;
    void resolveFarmerGeoLocation(farmer).then((geo) => {
      if (cancelled || !geo) return;
      autoLoadedFarmerRef.current = farmer.id;
      void loadForecastForLocation(geo);
    });
    return () => {
      cancelled = true;
    };
    // Auto-load saved profile location once when WeatherPage mounts or farmer logs in
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [farmer]);

  const loadForecastForLocation = async (location: GeoLocationOption) => {
    forecastAbortRef.current?.abort();
    const controller = new AbortController();
    forecastAbortRef.current = controller;

    const reqId = ++forecastRequestSeq.current;
    setSelectedLocation(location);
    setWeatherError(null);
    setIsLoadingWeather(true);

    try {
      const data = await fetchWeatherForecast(
        location.latitude,
        location.longitude,
        controller.signal
      );
      if (reqId !== forecastRequestSeq.current) return;
      setWeather(data);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      if (reqId !== forecastRequestSeq.current) return;
      const message =
        err instanceof Error && language === 'en'
          ? err.message
          : t('weather.fetchFailed');
      setWeatherError(message);
      setWeather(null);
    } finally {
      if (reqId === forecastRequestSeq.current) {
        setIsLoadingWeather(false);
      }
    }
  };

  const handleSearchSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = searchQuery.trim();
    if (trimmed.length < 2) {
      setSearchError(t('weather.errMinChars'));
      return;
    }

    searchAbortRef.current?.abort();
    const controller = new AbortController();
    searchAbortRef.current = controller;

    const reqId = ++searchRequestSeq.current;
    setSearchError(null);
    setLocationError(null);
    setIsSearching(true);
    setHasSearched(true);

    try {
      const results = await searchLocations(trimmed, controller.signal);
      if (reqId !== searchRequestSeq.current) return;
      setSearchResults(results);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      if (reqId !== searchRequestSeq.current) return;
      setSearchResults([]);
      setSearchError(
        err instanceof Error && language === 'en'
          ? err.message
          : t('weather.fetchFailed')
      );
    } finally {
      if (reqId === searchRequestSeq.current) {
        setIsSearching(false);
      }
    }
  };

  const handleSelectSearchResult = (loc: GeoLocationOption) => {
    setSearchResults([]);
    setHasSearched(false);
    setSearchError(null);
    setLocationError(null);
    void loadForecastForLocation(loc);
  };

  const handleUseMyLocation = () => {
    if (!('geolocation' in navigator)) {
      setLocationError(t('profile.geoUnsupported'));
      return;
    }

    setLocationError(null);
    setSearchError(null);
    setIsLocating(true);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const resolved = await reverseResolveLocationName(
            position.coords.latitude,
            position.coords.longitude
          );
          setIsLocating(false);
          setSearchResults([]);
          setHasSearched(false);
          void loadForecastForLocation(resolved);
        } catch {
          setIsLocating(false);
        }
      },
      (geoError) => {
        setIsLocating(false);
        switch (geoError.code) {
          case geoError.PERMISSION_DENIED:
            setLocationError(t('profile.geoDenied'));
            break;
          case geoError.POSITION_UNAVAILABLE:
            setLocationError(t('profile.geoUnavailable'));
            break;
          case geoError.TIMEOUT:
            setLocationError(t('profile.geoTimeout'));
            break;
          default:
            setLocationError(t('profile.geoUnavailable'));
        }
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
    );
  };

  const farmingInsights = useMemo(() => {
    if (!weather) return [];
    return generateFarmingInsights(weather, language);
  }, [weather, language]);

  const todaySummary = weather?.daily7Days[0];

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => onNavigate('dashboard')}
          className="-ml-2"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{t('common.backToDashboard')}</span>
        </Button>

        {weather && !weatherError ? (
          <Badge tone="success">{t('weather.badgeLive')}</Badge>
        ) : (
          <Badge tone="neutral">{t('weather.badgeDefault')}</Badge>
        )}
      </div>

      {/* 1. Page Introduction */}
      <Card className="bg-gradient-to-br from-surface to-agri-50/40">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest-800 text-white">
                <CloudSun className="h-4 w-4" />
              </div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-ink-primary">
                {t('weather.title')}
              </h2>
            </div>
            <p className="text-sm text-ink-secondary leading-relaxed">
              {t('weather.intro')}
            </p>
          </div>
        </div>
      </Card>

      {/* 2. Location Search & Current Location */}
      <Card className="space-y-4">
        <form
          onSubmit={handleSearchSubmit}
          className="flex flex-col gap-3 sm:flex-row sm:items-end"
        >
          <div className="flex-1 space-y-1.5">
            <label
              htmlFor={searchInputId}
              className="block text-sm font-medium text-ink-primary"
            >
              {t('weather.searchLabel')}
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
              <input
                id={searchInputId}
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (searchError) setSearchError(null);
                }}
                placeholder={t('weather.searchPlaceholder')}
                className="w-full rounded-xl border border-border-subtle bg-warm-white pl-10 pr-3.5 py-2.5 text-sm text-ink-primary placeholder:text-ink-muted focus:border-agri-600 focus:bg-surface focus:outline-none focus:ring-2 focus:ring-agri-500/30"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              type="submit"
              variant="primary"
              size="md"
              isLoading={isSearching}
              className="flex-1 sm:flex-none"
            >
              <Search className="h-4 w-4" />
              <span>{t('weather.searchBtn')}</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="md"
              isLoading={isLocating}
              onClick={handleUseMyLocation}
              className="flex-1 sm:flex-none"
            >
              <Navigation className="h-4 w-4" />
              <span>{t('weather.useLocationBtn')}</span>
            </Button>
          </div>
        </form>

        {searchError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800"
          >
            <AlertCircle className="h-4 w-4 mt-0.5 shrink-0 text-red-600" />
            <span>{searchError}</span>
          </div>
        )}

        {locationError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900"
          >
            <AlertCircle className="h-4 w-4 mt-0.5 shrink-0 text-amber-700" />
            <span>{locationError}</span>
          </div>
        )}

        {/* Search Results List */}
        {hasSearched && !isSearching && !searchError && (
          <div className="space-y-2">
            {searchResults.length === 0 ? (
              <p className="text-xs text-ink-muted rounded-xl bg-surface-muted px-3.5 py-2.5">
                {t('weather.noResults', { query: searchQuery.trim() })}
              </p>
            ) : (
              <div className="space-y-1.5">
                <p className="text-xs font-medium text-ink-muted">
                  {t('weather.selectLocation')}
                </p>
                <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {searchResults.map((loc) => (
                    <li key={loc.id}>
                      <button
                        type="button"
                        onClick={() => handleSelectSearchResult(loc)}
                        className="w-full flex items-start justify-between gap-2 rounded-xl border border-border-subtle bg-surface p-3 text-left hover:border-agri-500/60 hover:bg-agri-50/40 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-agri-500"
                      >
                        <div className="flex items-start gap-2.5 min-w-0">
                          <MapPin className="h-4 w-4 mt-0.5 shrink-0 text-agri-600" />
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-ink-primary truncate">
                              {loc.name}
                            </p>
                            <p className="text-xs text-ink-muted truncate">
                              {[loc.region, loc.country].filter(Boolean).join(', ')}
                            </p>
                          </div>
                        </div>
                        <span className="text-[11px] font-mono text-ink-muted shrink-0">
                          {loc.latitude.toFixed(2)}°, {loc.longitude.toFixed(2)}°
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </Card>

      {/* Initial Empty State (No location selected yet) */}
      {!selectedLocation && !isLoadingWeather && !weatherError && (
        <Card className="py-10 text-center space-y-3 bg-surface-muted/40">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-agri-100 text-forest-800">
            <MapPin className="h-6 w-6" />
          </div>
          <h3 className="font-display text-base font-semibold text-ink-primary">
            {t('weather.emptyTitle')}
          </h3>
          <p className="mx-auto max-w-md text-xs sm:text-sm text-ink-secondary leading-relaxed">
            {t('weather.emptyDesc')}
          </p>
        </Card>
      )}

      {/* Loading State */}
      {isLoadingWeather && (
        <Card className="py-10 text-center space-y-3">
          <RefreshCw className="mx-auto h-6 w-6 animate-spin text-agri-600" />
          <p className="text-sm font-medium text-ink-primary">
            {t('weather.loading')}
          </p>
        </Card>
      )}

      {/* Weather Fetch Error + Retry */}
      {weatherError && !isLoadingWeather && selectedLocation && (
        <Card className="border-red-200 bg-red-50/70 space-y-3">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 mt-0.5 shrink-0 text-red-600" />
            <div className="space-y-1">
              <p className="font-display text-sm font-semibold text-red-900">
                {t('weather.errorTitle')}
              </p>
              <p className="text-xs text-red-800 leading-relaxed">{weatherError}</p>
            </div>
          </div>
          <div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void loadForecastForLocation(selectedLocation)}
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>{t('common.retry')}</span>
            </Button>
          </div>
        </Card>
      )}

      {/* Live Weather Content */}
      {weather && !isLoadingWeather && !weatherError && selectedLocation && (
        <div className="space-y-6">
          {/* 3. Main Current-Weather Summary Card */}
          <Card className="bg-gradient-to-br from-forest-950 via-forest-900 to-forest-800 text-white border-forest-800/30 p-6">
            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2 text-xs text-agri-100">
                  <MapPin className="h-3.5 w-3.5 text-agri-400" />
                  <span className="font-semibold text-white">
                    {selectedLocation.name}
                  </span>
                  {(selectedLocation.region || selectedLocation.country) && (
                    <span className="text-agri-100/80">
                      · {[selectedLocation.region, selectedLocation.country].filter(Boolean).join(', ')}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-4 pt-1">
                  <WeatherIcon kind={weather.current.icon} className="h-12 w-12" />
                  <div>
                    <p className="font-display text-4xl font-bold tracking-tight">
                      {weather.current.temperatureC.toFixed(1)}°C
                    </p>
                    <p className="text-sm text-agri-100">
                      {weather.current.conditionLabel} · {t('dashboard.feelsLike')}{' '}
                      {weather.current.apparentTemperatureC.toFixed(1)}°C
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-col items-start md:items-end gap-2 text-xs text-agri-100/90">
                {todaySummary && (
                  <div className="flex flex-wrap items-center gap-3">
                    <span>
                      {t('weather.highLabel')} <strong className="text-white">{todaySummary.tempMaxC.toFixed(1)}°C</strong>
                    </span>
                    <span>
                      {t('weather.lowLabel')} <strong className="text-white">{todaySummary.tempMinC.toFixed(1)}°C</strong>
                    </span>
                  </div>
                )}

                {todaySummary?.sunrise && todaySummary?.sunset && (
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="inline-flex items-center gap-1">
                      <Sunrise className="h-3.5 w-3.5 text-amber-300" />
                      {formatHourLabel(todaySummary.sunrise)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Sunset className="h-3.5 w-3.5 text-amber-300" />
                      {formatHourLabel(todaySummary.sunset)}
                    </span>
                  </div>
                )}

                <div className="flex items-center gap-2 pt-1">
                  <span>
                    {t('weather.timezoneLabel')} {weather.timezone} ({weather.timezoneAbbreviation})
                  </span>
                  <button
                    type="button"
                    onClick={() => void loadForecastForLocation(selectedLocation)}
                    aria-label={t('weather.refreshBtn')}
                    className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1 text-white hover:bg-white/20 transition-colors cursor-pointer"
                  >
                    <RefreshCw className="h-3 w-3" />
                    <span>{t('weather.refreshBtn')}</span>
                  </button>
                </div>
              </div>
            </div>
          </Card>

          {/* 4. Weather Details Grid */}
          <section aria-label="Current weather details" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Card>
              <div className="flex items-center gap-2 text-xs text-ink-muted">
                <Droplets className="h-4 w-4 text-sky-600" />
                <span>{t('dashboard.humidity')}</span>
              </div>
              <p className="mt-2 font-display text-xl font-bold text-ink-primary">
                {weather.current.humidityPercent}%
              </p>
            </Card>

            <Card>
              <div className="flex items-center gap-2 text-xs text-ink-muted">
                <CloudRain className="h-4 w-4 text-sky-600" />
                <span>{t('dashboard.rainfall')}</span>
              </div>
              <p className="mt-2 font-display text-xl font-bold text-ink-primary">
                {weather.current.precipitationMm.toFixed(1)} mm
              </p>
            </Card>

            <Card>
              <div className="flex items-center gap-2 text-xs text-ink-muted">
                <Wind className="h-4 w-4 text-agri-600" />
                <span>{t('dashboard.wind')}</span>
              </div>
              <p className="mt-2 font-display text-xl font-bold text-ink-primary">
                {weather.current.windSpeedKmh.toFixed(1)} km/h
              </p>
              <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-ink-muted">
                <Compass className="h-3 w-3" />
                <span>
                  {weather.current.windDirectionLabel} ({weather.current.windDirectionDeg}°)
                </span>
              </p>
            </Card>

            <Card>
              <div className="flex items-center gap-2 text-xs text-ink-muted">
                <Cloud className="h-4 w-4 text-slate-500" />
                <span>{t('weather.cloudCover')}</span>
              </div>
              <p className="mt-2 font-display text-xl font-bold text-ink-primary">
                {weather.current.cloudCoverPercent}%
              </p>
            </Card>
          </section>

          {/* 5. 24-Hour Forecast */}
          <Card className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-base font-semibold text-ink-primary">
                {t('weather.next24h')}
              </h3>
              <span className="text-xs text-ink-muted">
                {weather.timezone}
              </span>
            </div>

            <div className="flex gap-2.5 overflow-x-auto pb-2">
              {weather.hourlyNext24h.map((hour, index) => (
                <div
                  key={hour.time}
                  className={cn(
                    'min-w-[92px] shrink-0 rounded-xl border p-3 text-center space-y-1.5',
                    index === 0
                      ? 'border-agri-500/40 bg-agri-50/60'
                      : 'border-border-subtle bg-surface-muted/40'
                  )}
                >
                  <p className="text-[11px] font-medium text-ink-muted">
                    {index === 0 ? t('weather.nowLabel') : hour.label}
                  </p>
                  <div className="flex justify-center">
                    <WeatherIcon kind={hour.icon} className="h-5 w-5" />
                  </div>
                  <p className="font-display text-sm font-bold text-ink-primary">
                    {hour.temperatureC.toFixed(1)}°C
                  </p>
                  <p className="text-[11px] text-sky-700">
                    {hour.precipitationMm.toFixed(1)} mm
                    {hour.precipitationProbability !== null
                      ? ` · ${hour.precipitationProbability}%`
                      : ''}
                  </p>
                </div>
              ))}
            </div>
          </Card>

          {/* 6. 7-Day Forecast & 7. Farming Insights */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* 7-Day Forecast */}
            <Card className="lg:col-span-7 space-y-3">
              <h3 className="font-display text-base font-semibold text-ink-primary">
                {t('weather.forecast7d')}
              </h3>
              <ul className="divide-y divide-border-subtle">
                {weather.daily7Days.map((day) => (
                  <li
                    key={day.date}
                    className="flex flex-wrap items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
                  >
                    <div className="flex items-center gap-3 min-w-[140px]">
                      <WeatherIcon kind={day.icon} className="h-5 w-5 shrink-0" />
                      <div>
                        <p className="text-sm font-medium text-ink-primary">
                          {day.dayLabel}
                        </p>
                        <p className="text-xs text-ink-muted">{day.conditionLabel}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 text-xs text-ink-secondary">
                      <span className="inline-flex items-center gap-1 text-sky-700">
                        <CloudRain className="h-3.5 w-3.5" />
                        {day.precipitationSumMm.toFixed(1)} mm
                      </span>
                      <span className="hidden sm:inline-flex items-center gap-1">
                        <Wind className="h-3.5 w-3.5 text-ink-muted" />
                        {day.windSpeedMaxKmh.toFixed(0)} km/h
                      </span>
                      <span className="font-display text-sm font-semibold text-ink-primary min-w-[88px] text-right">
                        {day.tempMinC.toFixed(0)}° / {day.tempMaxC.toFixed(0)}°C
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            </Card>

            {/* Farming Insights */}
            <Card className="lg:col-span-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Lightbulb className="h-4 w-4 text-harvest-gold" />
                  <h3 className="font-display text-base font-semibold text-ink-primary">
                    {t('weather.insightsTitle')}
                  </h3>
                </div>
                <Badge tone="success">{t('weather.ruleBased')}</Badge>
              </div>

              <div className="space-y-3">
                {farmingInsights.map((insight) => (
                  <div
                    key={insight.id}
                    className={cn(
                      'rounded-xl border p-3.5 space-y-1.5',
                      insight.tone === 'warning'
                        ? 'border-amber-200 bg-amber-50/60'
                        : insight.tone === 'success'
                          ? 'border-agri-500/30 bg-agri-50/60'
                          : 'border-border-subtle bg-surface-muted/50'
                    )}
                  >
                    <p className="font-display text-sm font-semibold text-ink-primary">
                      {insight.title}
                    </p>
                    <p className="text-xs text-ink-secondary">
                      <strong className="text-ink-primary">{t('weather.observation')}</strong>{' '}
                      {insight.observation}
                    </p>
                    <p className="text-xs text-ink-secondary leading-relaxed">
                      <strong className="text-ink-primary">{t('weather.suggestion')}</strong>{' '}
                      {insight.suggestion}
                    </p>
                  </div>
                ))}
              </div>

              <p className="text-[11px] text-ink-muted leading-relaxed border-t border-border-subtle pt-3">
                {t('weather.disclaimer')}
              </p>
            </Card>
          </div>

          {/* 8. Data Source & Last Updated */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted px-1">
            <span>{t('weather.attribution')}</span>
            <span>
              {t('weather.lastUpdated')}{' '}
              {new Date(weather.fetchedAtIso).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
              })}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
