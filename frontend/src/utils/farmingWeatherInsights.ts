import type { WeatherForecastData } from '@/services/weatherService';

export interface FarmingInsight {
  id: string;
  title: string;
  tone: 'info' | 'warning' | 'success';
  observation: string;
  suggestion: string;
}

export function generateFarmingInsights(
  weather: WeatherForecastData
): FarmingInsight[] {
  const insights: FarmingInsight[] = [];

  const next24hPrecip = weather.hourlyNext24h.reduce(
    (sum, item) => sum + item.precipitationMm,
    0
  );
  const max24hProb = weather.hourlyNext24h.reduce(
    (max, item) => Math.max(max, item.precipitationProbability ?? 0),
    0
  );
  const max24hWind = weather.hourlyNext24h.reduce(
    (max, item) => Math.max(max, item.windSpeedKmh),
    weather.current.windSpeedKmh
  );
  const next3DaysPrecip = weather.daily7Days
    .slice(0, 3)
    .reduce((sum, d) => sum + d.precipitationSumMm, 0);
  const todayMaxTemp =
    weather.daily7Days[0]?.tempMaxC ?? weather.current.temperatureC;

  // 1. Rain expected
  if (next24hPrecip >= 2 || max24hProb >= 60) {
    insights.push({
      id: 'rain-expected',
      title: 'Rainfall Expected Soon',
      tone: 'info',
      observation: `Next 24h forecast shows ${next24hPrecip.toFixed(1)} mm total precipitation (peak probability ${max24hProb}%).`,
      suggestion:
        'Monitor field drainage channels and avoid unnecessary irrigation while rainfall is expected.',
    });
  } else if (next24hPrecip < 0.5 && next3DaysPrecip < 2) {
    // 2. Low rainfall window
    insights.push({
      id: 'low-rainfall',
      title: 'Dry 3-Day Window',
      tone: 'info',
      observation: `Forecast indicates minimal rainfall (${next3DaysPrecip.toFixed(1)} mm over the next 3 days).`,
      suggestion:
        'Check root-zone soil moisture by hand before scheduling irrigation, especially for shallow-rooted crops.',
    });
  }

  // 3. High temperature
  if (weather.current.temperatureC >= 35 || todayMaxTemp >= 36) {
    insights.push({
      id: 'high-temperature',
      title: 'High Daytime Heat',
      tone: 'warning',
      observation: `Current temperature is ${weather.current.temperatureC.toFixed(1)}°C with a daily high near ${todayMaxTemp.toFixed(1)}°C.`,
      suggestion:
        'Monitor topsoil moisture and watch for afternoon wilting or crop water stress; prefer early morning or late evening irrigation.',
    });
  }

  // 4. Strong winds
  if (weather.current.windSpeedKmh >= 20 || max24hWind >= 25) {
    insights.push({
      id: 'strong-winds',
      title: 'Elevated Wind Speeds',
      tone: 'warning',
      observation: `Wind is ${weather.current.windSpeedKmh.toFixed(1)} km/h ${weather.current.windDirectionLabel} (24h peak up to ${max24hWind.toFixed(1)} km/h).`,
      suggestion:
        'Exercise caution with spraying or other wind-sensitive field activities to minimize drift.',
    });
  }

  // 5. High humidity + moisture
  if (
    weather.current.humidityPercent >= 80 &&
    (weather.current.precipitationMm > 0 || next24hPrecip >= 2)
  ) {
    insights.push({
      id: 'humid-conditions',
      title: 'High Humidity & Leaf Wetness',
      tone: 'warning',
      observation: `Relative humidity is ${weather.current.humidityPercent}% alongside recent or expected rainfall.`,
      suggestion:
        'Scout lower leaves and dense canopies regularly for signs of moisture-related stress. Weather alone does not diagnose disease; verify any symptoms locally.',
    });
  }

  // 6. Calm/moderate fallback
  if (insights.length === 0) {
    insights.push({
      id: 'moderate-window',
      title: 'Moderate Field Conditions',
      tone: 'success',
      observation: `Current conditions are ${weather.current.temperatureC.toFixed(1)}°C, ${weather.current.humidityPercent}% humidity, and ${weather.current.windSpeedKmh.toFixed(1)} km/h wind.`,
      suggestion:
        'Conditions appear steady for routine field scouting and general crop care.',
    });
  }

  return insights;
}
