import type { SupportedLanguage } from '@/types/auth';
import type { WeatherForecastData } from '@/services/weatherService';

export interface FarmingInsight {
  id: string;
  title: string;
  tone: 'info' | 'warning' | 'success';
  observation: string;
  suggestion: string;
}

export function generateFarmingInsights(
  weather: WeatherForecastData,
  language: SupportedLanguage = 'en'
): FarmingInsight[] {
  const insights: FarmingInsight[] = [];
  const isHi = language === 'hi';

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
      title: isHi ? 'जल्द वर्षा की संभावना' : 'Rainfall Expected Soon',
      tone: 'info',
      observation: isHi
        ? `अगले 24 घंटों में कुल ${next24hPrecip.toFixed(1)} mm वर्षा का पूर्वानुमान है (अधिकतम संभावना ${max24hProb}%)।`
        : `Next 24h forecast shows ${next24hPrecip.toFixed(1)} mm total precipitation (peak probability ${max24hProb}%).`,
      suggestion: isHi
        ? 'खेत की जल-निकासी नालियों की जाँच करें और बारिश की संभावना के बीच अनावश्यक सिंचाई से बचें।'
        : 'Monitor field drainage channels and avoid unnecessary irrigation while rainfall is expected.',
    });
  } else if (next24hPrecip < 0.5 && next3DaysPrecip < 2) {
    // 2. Low rainfall window
    insights.push({
      id: 'low-rainfall',
      title: isHi ? 'अगले 3 दिन शुष्क मौसम' : 'Dry 3-Day Window',
      tone: 'info',
      observation: isHi
        ? `पूर्वानुमान के अनुसार अगले 3 दिनों में बहुत कम वर्षा (${next3DaysPrecip.toFixed(1)} mm) है।`
        : `Forecast indicates minimal rainfall (${next3DaysPrecip.toFixed(1)} mm over the next 3 days).`,
      suggestion: isHi
        ? 'सिंचाई से पहले जड़ क्षेत्र की मिट्टी की नमी की जाँच करें, विशेषकर उथली जड़ वाली फसलों में।'
        : 'Check root-zone soil moisture by hand before scheduling irrigation, especially for shallow-rooted crops.',
    });
  }

  // 3. High temperature
  if (weather.current.temperatureC >= 35 || todayMaxTemp >= 36) {
    insights.push({
      id: 'high-temperature',
      title: isHi ? 'दिन में अधिक गर्मी' : 'High Daytime Heat',
      tone: 'warning',
      observation: isHi
        ? `वर्तमान तापमान ${weather.current.temperatureC.toFixed(1)}°C है और आज का अधिकतम तापमान ${todayMaxTemp.toFixed(1)}°C के आसपास है।`
        : `Current temperature is ${weather.current.temperatureC.toFixed(1)}°C with a daily high near ${todayMaxTemp.toFixed(1)}°C.`,
      suggestion: isHi
        ? 'ऊपरी मिट्टी की नमी पर ध्यान दें और दोपहर में मुरझाने के लक्षण देखें; सुबह या शाम को सिंचाई प्राथमिकता दें।'
        : 'Monitor topsoil moisture and watch for afternoon wilting or crop water stress; prefer early morning or late evening irrigation.',
    });
  }

  // 4. Strong winds
  if (weather.current.windSpeedKmh >= 20 || max24hWind >= 25) {
    insights.push({
      id: 'strong-winds',
      title: isHi ? 'तेज हवा की गति' : 'Elevated Wind Speeds',
      tone: 'warning',
      observation: isHi
        ? `हवा की गति ${weather.current.windSpeedKmh.toFixed(1)} km/h (${weather.current.windDirectionLabel}) है (24 घंटे में अधिकतम ${max24hWind.toFixed(1)} km/h)।`
        : `Wind is ${weather.current.windSpeedKmh.toFixed(1)} km/h ${weather.current.windDirectionLabel} (24h peak up to ${max24hWind.toFixed(1)} km/h).`,
      suggestion: isHi
        ? 'छिड़काव या हवा से प्रभावित होने वाले कृषि कार्यों में सावधानी बरतें ताकि बहाव कम हो।'
        : 'Exercise caution with spraying or other wind-sensitive field activities to minimize drift.',
    });
  }

  // 5. High humidity + moisture
  if (
    weather.current.humidityPercent >= 80 &&
    (weather.current.precipitationMm > 0 || next24hPrecip >= 2)
  ) {
    insights.push({
      id: 'humid-conditions',
      title: isHi ? 'अधिक नमी और पत्तों पर गीलापन' : 'High Humidity & Leaf Wetness',
      tone: 'warning',
      observation: isHi
        ? `हाल की या संभावित वर्षा के साथ सापेक्ष आर्द्रता ${weather.current.humidityPercent}% है।`
        : `Relative humidity is ${weather.current.humidityPercent}% alongside recent or expected rainfall.`,
      suggestion: isHi
        ? 'निचली पत्तियों और घनी फसल की नियमित निगरानी करें। केवल मौसम से रोग की पुष्टि नहीं होती; स्थानीय जाँच अवश्य करें।'
        : 'Scout lower leaves and dense canopies regularly for signs of moisture-related stress. Weather alone does not diagnose disease; verify any symptoms locally.',
    });
  }

  // 6. Calm/moderate fallback
  if (insights.length === 0) {
    insights.push({
      id: 'moderate-window',
      title: isHi ? 'संतुलित खेत परिस्थितियाँ' : 'Moderate Field Conditions',
      tone: 'success',
      observation: isHi
        ? `वर्तमान मौसम ${weather.current.temperatureC.toFixed(1)}°C, ${weather.current.humidityPercent}% नमी और ${weather.current.windSpeedKmh.toFixed(1)} km/h हवा है।`
        : `Current conditions are ${weather.current.temperatureC.toFixed(1)}°C, ${weather.current.humidityPercent}% humidity, and ${weather.current.windSpeedKmh.toFixed(1)} km/h wind.`,
      suggestion: isHi
        ? 'नियमित खेत निरीक्षण और सामान्य फसल देखभाल के लिए परिस्थितियाँ अनुकूल प्रतीत होती हैं।'
        : 'Conditions appear steady for routine field scouting and general crop care.',
    });
  }

  return insights;
}
