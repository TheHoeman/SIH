import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Sun, Cloud, CloudRain, Thermometer, Droplets, Wind } from "lucide-react";
import { useLanguage } from "@/hooks/use-language";

interface WeatherWidgetProps {
  location?: string;
}

export default function WeatherWidget({ location = "Delhi" }: WeatherWidgetProps) {
  const { t, language } = useLanguage();

  const { data: weatherData, isLoading, error } = useQuery({
    queryKey: ['/api/weather', location, language],
    staleTime: 10 * 60 * 1000, // 10 minutes
  }) as { data: any, isLoading: boolean, error: any };

  const getWeatherIcon = (condition: string) => {
    switch (condition?.toLowerCase()) {
      case 'clear':
      case 'sunny':
        return Sun;
      case 'clouds':
      case 'cloudy':
        return Cloud;
      case 'rain':
      case 'drizzle':
        return CloudRain;
      default:
        return Sun;
    }
  };

  if (isLoading) {
    return (
      <section className="p-4">
        <Card className="p-6">
          <Skeleton className="h-6 w-32 mb-4" />
          <div className="grid grid-cols-3 gap-4">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
          <Skeleton className="h-12 w-full mt-4" />
        </Card>
      </section>
    );
  }

  if (error || !weatherData) {
    return (
      <section className="p-4">
        <Card className="p-6 bg-destructive/10 border-destructive/20">
          <p className="text-destructive text-center">{t('error_occurred')}</p>
        </Card>
      </section>
    );
  }

  const WeatherIcon = getWeatherIcon(weatherData.current.condition);

  return (
    <section className="p-4">
      <div className="bg-gradient-to-r from-blue-400 to-blue-600 rounded-xl p-6 text-white shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold" data-testid="weather-title">
            {t('todays_weather')}
          </h3>
          <WeatherIcon className="w-6 h-6" />
        </div>
        
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center">
            <div className="flex items-center justify-center mb-1">
              <Thermometer className="w-4 h-4 mr-1" />
              <p className="text-3xl font-bold" data-testid="temperature">
                {weatherData.current.temperature}°C
              </p>
            </div>
            <p className="text-sm opacity-90">{t('temperature')}</p>
          </div>
          
          <div className="text-center">
            <div className="flex items-center justify-center mb-1">
              <Droplets className="w-4 h-4 mr-1" />
              <p className="text-3xl font-bold" data-testid="humidity">
                {weatherData.current.humidity}%
              </p>
            </div>
            <p className="text-sm opacity-90">{t('humidity')}</p>
          </div>
          
          <div className="text-center">
            <div className="flex items-center justify-center mb-1">
              <Wind className="w-4 h-4 mr-1" />
              <p className="text-3xl font-bold" data-testid="wind-speed">
                {weatherData.current.windSpeed}
              </p>
            </div>
            <p className="text-sm opacity-90">{t('wind_speed')}</p>
          </div>
        </div>
        
        {weatherData.farmingAdvice && (
          <div className="mt-4 p-3 bg-white/20 rounded-lg">
            <p className="text-sm" data-testid="weather-advice">
              {weatherData.farmingAdvice}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
