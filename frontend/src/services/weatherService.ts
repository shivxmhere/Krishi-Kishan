import {
  describeWeatherCode,
  formatWindDirection,
  type WeatherIconKind,
} from '@/utils/weatherCodeMap';

const FORECAST_API_URL = 'https://api.open-meteo.com/v1/forecast';
const GEOCODING_API_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const REVERSE_GEOCODE_URL = 'https://nominatim.openstreetmap.org/reverse';
const REQUEST_TIMEOUT_MS = 10000;

export interface ResolvedAddressParts {
  village: string;
  city: string;
  district: string;
  state: string;
  country: string;
  postalCode: string;
}

export interface GeoLocationOption {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  region: string;
  country: string;
  reverseGeocoded?: boolean;
  addressParts?: ResolvedAddressParts;
}

export interface CurrentWeather {
  time: string;
  temperatureC: number;
  apparentTemperatureC: number;
  humidityPercent: number;
  precipitationMm: number;
  rainMm: number;
  cloudCoverPercent: number;
  windSpeedKmh: number;
  windDirectionDeg: number;
  windDirectionLabel: string;
  weatherCode: number;
  conditionLabel: string;
  icon: WeatherIconKind;
}

export interface HourlyForecastItem {
  time: string;
  label: string;
  temperatureC: number;
  precipitationMm: number;
  precipitationProbability: number | null;
  windSpeedKmh: number;
  weatherCode: number;
  conditionLabel: string;
  icon: WeatherIconKind;
}

export interface DailyForecastItem {
  date: string;
  dayLabel: string;
  weatherCode: number;
  conditionLabel: string;
  icon: WeatherIconKind;
  tempMinC: number;
  tempMaxC: number;
  precipitationSumMm: number;
  precipitationProbabilityMax: number | null;
  windSpeedMaxKmh: number;
  sunrise: string | null;
  sunset: string | null;
}

export interface WeatherForecastData {
  latitude: number;
  longitude: number;
  timezone: string;
  timezoneAbbreviation: string;
  fetchedAtIso: string;
  current: CurrentWeather;
  hourlyNext24h: HourlyForecastItem[];
  daily7Days: DailyForecastItem[];
}

interface OpenMeteoGeocodingRaw {
  results?: Array<{
    id?: number;
    name?: string;
    latitude?: number;
    longitude?: number;
    admin1?: string;
    admin2?: string;
    country?: string;
  }>;
}

interface OpenMeteoForecastRaw {
  latitude?: number;
  longitude?: number;
  timezone?: string;
  timezone_abbreviation?: string;
  current?: {
    time?: string;
    temperature_2m?: number;
    relative_humidity_2m?: number;
    apparent_temperature?: number;
    precipitation?: number;
    rain?: number;
    weather_code?: number;
    cloud_cover?: number;
    wind_speed_10m?: number;
    wind_direction_10m?: number;
  };
  hourly?: {
    time?: string[];
    temperature_2m?: number[];
    precipitation_probability?: Array<number | null>;
    precipitation?: number[];
    weather_code?: number[];
    wind_speed_10m?: number[];
  };
  daily?: {
    time?: string[];
    weather_code?: number[];
    temperature_2m_max?: number[];
    temperature_2m_min?: number[];
    precipitation_sum?: number[];
    precipitation_probability_max?: Array<number | null>;
    sunrise?: string[];
    sunset?: string[];
    wind_speed_10m_max?: number[];
  };
}

async function fetchJsonWithTimeout<T>(
  url: string,
  externalSignal?: AbortSignal
): Promise<T> {
  const controller = new AbortController();
  let timedOut = false;

  const onExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort();
    } else {
      externalSignal.addEventListener('abort', onExternalAbort, { once: true });
    }
  }

  const timeoutId = window.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`Weather service returned HTTP ${response.status}.`);
    }

    return (await response.json()) as T;
  } catch (err) {
    if (timedOut) {
      throw new Error('Request timed out. Please check your connection and retry.');
    }
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    if (err instanceof Error) {
      throw err;
    }
    throw new Error('Network error while contacting weather service.');
  } finally {
    window.clearTimeout(timeoutId);
    if (externalSignal) {
      externalSignal.removeEventListener('abort', onExternalAbort);
    }
  }
}

export function formatHourLabel(isoLocalTime: string): string {
  const timePart = isoLocalTime.split('T')[1];
  if (!timePart) return isoLocalTime;
  const [hourStr, minuteStr] = timePart.split(':');
  const hour = Number(hourStr);
  if (!Number.isFinite(hour)) return timePart;
  const suffix = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${hour12}:${minuteStr ?? '00'} ${suffix}`;
}

export function formatDayLabel(isoDate: string, index: number): string {
  if (index === 0) return 'Today';
  if (index === 1) return 'Tomorrow';
  const [year, month, day] = isoDate.split('-').map(Number);
  if (!year || !month || !day) return isoDate;
  const dateObj = new Date(Date.UTC(year, month - 1, day));
  return dateObj.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

export async function searchLocations(
  query: string,
  signal?: AbortSignal
): Promise<GeoLocationOption[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) {
    throw new Error('Please enter at least 2 characters to search for a location.');
  }

  const params = new URLSearchParams({
    name: trimmed,
    count: '8',
    language: 'en',
    format: 'json',
  });

  const data = await fetchJsonWithTimeout<OpenMeteoGeocodingRaw>(
    `${GEOCODING_API_URL}?${params.toString()}`,
    signal
  );

  if (!Array.isArray(data.results) || data.results.length === 0) {
    return [];
  }

  return data.results
    .filter(
      (item) =>
        typeof item.name === 'string' &&
        isFiniteNumber(item.latitude) &&
        isFiniteNumber(item.longitude)
    )
    .map((item, idx) => {
      const regionParts = [item.admin2, item.admin1].filter(
        (part): part is string => Boolean(part && part.trim())
      );
      return {
        id: `${item.id ?? idx}-${item.latitude}-${item.longitude}`,
        name: item.name as string,
        latitude: item.latitude as number,
        longitude: item.longitude as number,
        region: regionParts.join(', '),
        country: item.country ?? '',
      };
    });
}

export async function reverseResolveLocationName(
  latitude: number,
  longitude: number,
  signal?: AbortSignal
): Promise<GeoLocationOption> {
  const fallback: GeoLocationOption = {
    id: `gps-${latitude.toFixed(4)}-${longitude.toFixed(4)}`,
    name: `Current Location (${latitude.toFixed(2)}°, ${longitude.toFixed(2)}°)`,
    latitude,
    longitude,
    region: 'GPS Coordinates',
    country: '',
    reverseGeocoded: false,
  };

  try {
    const params = new URLSearchParams({
      format: 'jsonv2',
      lat: String(latitude),
      lon: String(longitude),
      zoom: '14',
    });
    const data = await fetchJsonWithTimeout<{
      address?: {
        hamlet?: string;
        village?: string;
        suburb?: string;
        town?: string;
        city?: string;
        county?: string;
        state_district?: string;
        state?: string;
        country?: string;
        postcode?: string;
      };
    }>(`${REVERSE_GEOCODE_URL}?${params.toString()}`, signal);

    const addr = data.address;
    if (!addr) return fallback;

    const villageOrLocality =
      addr.village || addr.hamlet || addr.suburb || addr.town || addr.city || '';
    const cityOrTown = addr.city || addr.town || '';
    const districtName = addr.state_district || addr.county || '';
    const stateName = addr.state || '';
    const countryName = addr.country || '';
    const postalCode = addr.postcode || '';

    const placeName = villageOrLocality || districtName || fallback.name;
    const regionParts = [districtName, stateName].filter((part) => Boolean(part.trim()));

    return {
      id: fallback.id,
      name: placeName,
      latitude,
      longitude,
      region: regionParts.join(', ') || 'Detected via GPS',
      country: countryName,
      reverseGeocoded: true,
      addressParts: {
        village: villageOrLocality,
        city: cityOrTown,
        district: districtName,
        state: stateName,
        country: countryName,
        postalCode,
      },
    };
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    return fallback;
  }
}

export async function fetchWeatherForecast(
  latitude: number,
  longitude: number,
  signal?: AbortSignal
): Promise<WeatherForecastData> {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: [
      'temperature_2m',
      'relative_humidity_2m',
      'apparent_temperature',
      'precipitation',
      'rain',
      'weather_code',
      'cloud_cover',
      'wind_speed_10m',
      'wind_direction_10m',
    ].join(','),
    hourly: [
      'temperature_2m',
      'precipitation_probability',
      'precipitation',
      'weather_code',
      'wind_speed_10m',
    ].join(','),
    daily: [
      'weather_code',
      'temperature_2m_max',
      'temperature_2m_min',
      'precipitation_sum',
      'precipitation_probability_max',
      'sunrise',
      'sunset',
      'wind_speed_10m_max',
    ].join(','),
    timezone: 'auto',
    forecast_days: '7',
  });

  const raw = await fetchJsonWithTimeout<OpenMeteoForecastRaw>(
    `${FORECAST_API_URL}?${params.toString()}`,
    signal
  );

  const cur = raw.current;
  const hourly = raw.hourly;
  const daily = raw.daily;

  if (
    !cur ||
    !isFiniteNumber(cur.temperature_2m) ||
    !isFiniteNumber(cur.apparent_temperature) ||
    !isFiniteNumber(cur.relative_humidity_2m) ||
    !isFiniteNumber(cur.precipitation) ||
    !isFiniteNumber(cur.wind_speed_10m) ||
    !isFiniteNumber(cur.weather_code) ||
    typeof cur.time !== 'string'
  ) {
    throw new Error('Incomplete current weather data received from Open-Meteo.');
  }

  if (
    !hourly ||
    !Array.isArray(hourly.time) ||
    !Array.isArray(hourly.temperature_2m) ||
    !Array.isArray(hourly.precipitation) ||
    !Array.isArray(hourly.weather_code) ||
    !Array.isArray(hourly.wind_speed_10m)
  ) {
    throw new Error('Incomplete hourly forecast data received from Open-Meteo.');
  }

  if (
    !daily ||
    !Array.isArray(daily.time) ||
    !Array.isArray(daily.weather_code) ||
    !Array.isArray(daily.temperature_2m_max) ||
    !Array.isArray(daily.temperature_2m_min) ||
    !Array.isArray(daily.precipitation_sum) ||
    !Array.isArray(daily.wind_speed_10m_max)
  ) {
    throw new Error('Incomplete 7-day forecast data received from Open-Meteo.');
  }

  const curInfo = describeWeatherCode(cur.weather_code);
  const current: CurrentWeather = {
    time: cur.time,
    temperatureC: cur.temperature_2m,
    apparentTemperatureC: cur.apparent_temperature,
    humidityPercent: cur.relative_humidity_2m,
    precipitationMm: cur.precipitation,
    rainMm: isFiniteNumber(cur.rain) ? cur.rain : cur.precipitation,
    cloudCoverPercent: isFiniteNumber(cur.cloud_cover) ? cur.cloud_cover : 0,
    windSpeedKmh: cur.wind_speed_10m,
    windDirectionDeg: isFiniteNumber(cur.wind_direction_10m)
      ? cur.wind_direction_10m
      : 0,
    windDirectionLabel: formatWindDirection(
      isFiniteNumber(cur.wind_direction_10m) ? cur.wind_direction_10m : 0
    ),
    weatherCode: cur.weather_code,
    conditionLabel: curInfo.label,
    icon: curInfo.icon,
  };

  // Slice next 24 hours starting at or after the current local hour
  const currentHourPrefix = cur.time.slice(0, 13);
  let startHourIdx = hourly.time.findIndex((t) => t.slice(0, 13) >= currentHourPrefix);
  if (startHourIdx < 0) startHourIdx = 0;

  const hourlyNext24h: HourlyForecastItem[] = [];
  const endHourIdx = Math.min(startHourIdx + 24, hourly.time.length);
  for (let i = startHourIdx; i < endHourIdx; i += 1) {
    const code = hourly.weather_code[i] ?? 0;
    const info = describeWeatherCode(code);
    hourlyNext24h.push({
      time: hourly.time[i],
      label: formatHourLabel(hourly.time[i]),
      temperatureC: hourly.temperature_2m[i] ?? 0,
      precipitationMm: hourly.precipitation[i] ?? 0,
      precipitationProbability: hourly.precipitation_probability?.[i] ?? null,
      windSpeedKmh: hourly.wind_speed_10m[i] ?? 0,
      weatherCode: code,
      conditionLabel: info.label,
      icon: info.icon,
    });
  }

  const daily7Days: DailyForecastItem[] = daily.time.map((dateStr, idx) => {
    const code = daily.weather_code?.[idx] ?? 0;
    const info = describeWeatherCode(code);
    return {
      date: dateStr,
      dayLabel: formatDayLabel(dateStr, idx),
      weatherCode: code,
      conditionLabel: info.label,
      icon: info.icon,
      tempMinC: daily.temperature_2m_min?.[idx] ?? 0,
      tempMaxC: daily.temperature_2m_max?.[idx] ?? 0,
      precipitationSumMm: daily.precipitation_sum?.[idx] ?? 0,
      precipitationProbabilityMax:
        daily.precipitation_probability_max?.[idx] ?? null,
      windSpeedMaxKmh: daily.wind_speed_10m_max?.[idx] ?? 0,
      sunrise: daily.sunrise?.[idx] ?? null,
      sunset: daily.sunset?.[idx] ?? null,
    };
  });

  return {
    latitude: raw.latitude ?? latitude,
    longitude: raw.longitude ?? longitude,
    timezone: raw.timezone ?? 'UTC',
    timezoneAbbreviation: raw.timezone_abbreviation ?? '',
    fetchedAtIso: new Date().toISOString(),
    current,
    hourlyNext24h,
    daily7Days,
  };
}
