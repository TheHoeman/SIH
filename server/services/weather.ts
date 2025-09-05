export interface WeatherData {
  temperature: number;
  humidity: number;
  windSpeed: number;
  condition: string;
  description: string;
  icon: string;
  uvIndex?: number;
  precipitation?: number;
}

export interface WeatherForecast {
  current: WeatherData;
  forecast: Array<{
    date: string;
    high: number;
    low: number;
    condition: string;
    description: string;
    precipitation: number;
  }>;
  farmingAdvice: string;
}

export async function getWeatherData(
  location: string = "Delhi", 
  language: string = 'en'
): Promise<WeatherForecast> {
  try {
    // Using OpenWeatherMap API - replace with actual API key
    const apiKey = process.env.WEATHER_API_KEY || process.env.OPENWEATHER_API_KEY || "demo_key";
    
    // Get current weather
    const currentResponse = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(location)}&appid=${apiKey}&units=metric&lang=${language}`
    );
    
    if (!currentResponse.ok) {
      throw new Error(`Weather API error: ${currentResponse.status}`);
    }
    
    const currentData = await currentResponse.json();
    
    // Get 5-day forecast
    const forecastResponse = await fetch(
      `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(location)}&appid=${apiKey}&units=metric&lang=${language}`
    );
    
    const forecastData = forecastResponse.ok ? await forecastResponse.json() : null;
    
    const current: WeatherData = {
      temperature: Math.round(currentData.main.temp),
      humidity: currentData.main.humidity,
      windSpeed: Math.round(currentData.wind.speed * 3.6), // Convert m/s to km/h
      condition: currentData.weather[0].main,
      description: currentData.weather[0].description,
      icon: currentData.weather[0].icon,
      uvIndex: currentData.uvi || undefined,
      precipitation: currentData.rain?.['1h'] || currentData.snow?.['1h'] || 0
    };
    
    // Process forecast data (daily highs/lows)
    const dailyForecasts: any[] = [];
    if (forecastData?.list) {
      const dailyData: Record<string, any> = {};
      
      forecastData.list.forEach((item: any) => {
        const date = new Date(item.dt * 1000).toISOString().split('T')[0];
        if (!dailyData[date]) {
          dailyData[date] = {
            date,
            high: item.main.temp_max,
            low: item.main.temp_min,
            condition: item.weather[0].main,
            description: item.weather[0].description,
            precipitation: item.rain?.['3h'] || item.snow?.['3h'] || 0
          };
        } else {
          dailyData[date].high = Math.max(dailyData[date].high, item.main.temp_max);
          dailyData[date].low = Math.min(dailyData[date].low, item.main.temp_min);
          dailyData[date].precipitation += item.rain?.['3h'] || item.snow?.['3h'] || 0;
        }
      });
      
      dailyForecasts.push(...Object.values(dailyData).slice(0, 5));
    }
    
    // Generate farming advice based on weather
    const farmingAdvice = generateFarmingAdviceFromWeather(current, dailyForecasts, language);
    
    return {
      current,
      forecast: dailyForecasts,
      farmingAdvice
    };
    
  } catch (error) {
    console.error('Weather API error:', error);
    
    // Return fallback data if API fails
    return {
      current: {
        temperature: 25,
        humidity: 65,
        windSpeed: 12,
        condition: "Clear",
        description: "Clear sky",
        icon: "01d",
        precipitation: 0
      },
      forecast: [],
      farmingAdvice: getLocalizedMessage("weather_unavailable", language)
    };
  }
}

function generateFarmingAdviceFromWeather(
  current: WeatherData, 
  forecast: any[], 
  language: string
): string {
  const temp = current.temperature;
  const humidity = current.humidity;
  const wind = current.windSpeed;
  const precipitation = current.precipitation || 0;
  
  let advice = "";
  
  // Temperature-based advice
  if (temp > 35) {
    advice += getLocalizedMessage("hot_weather_advice", language) + " ";
  } else if (temp < 10) {
    advice += getLocalizedMessage("cold_weather_advice", language) + " ";
  }
  
  // Humidity-based advice
  if (humidity > 80) {
    advice += getLocalizedMessage("high_humidity_advice", language) + " ";
  } else if (humidity < 30) {
    advice += getLocalizedMessage("low_humidity_advice", language) + " ";
  }
  
  // Wind-based advice
  if (wind > 20) {
    advice += getLocalizedMessage("windy_weather_advice", language) + " ";
  } else if (wind < 5) {
    advice += getLocalizedMessage("calm_weather_advice", language) + " ";
  }
  
  // Precipitation advice
  if (precipitation > 5) {
    advice += getLocalizedMessage("rainy_weather_advice", language) + " ";
  } else if (precipitation === 0 && humidity < 60) {
    advice += getLocalizedMessage("dry_weather_advice", language) + " ";
  }
  
  return advice || getLocalizedMessage("general_weather_advice", language);
}

function getLocalizedMessage(key: string, language: string): string {
  const messages: Record<string, Record<string, string>> = {
    weather_unavailable: {
      en: "Weather data temporarily unavailable. Check local conditions.",
      hi: "मौसम डेटा अस्थायी रूप से अनुपलब्ध। स्थानीय स्थितियों की जांच करें।",
      pa: "ਮੌਸਮ ਡੇਟਾ ਅਸਥਾਈ ਤੌਰ 'ਤੇ ਉਪਲਬਧ ਨਹੀਂ। ਸਥਾਨਕ ਸਥਿਤੀਆਂ ਦੀ ਜਾਂਚ ਕਰੋ।",
      gu: "હવામાન ડેટા અસ્થાયી રૂપે અનુપલબ્ધ. સ્થાનિક પરિસ્થિતિઓ તપાસો."
    },
    hot_weather_advice: {
      en: "High temperature detected. Increase irrigation frequency and avoid midday spraying.",
      hi: "उच्च तापमान का पता चला। सिंचाई की आवृत्ति बढ़ाएं और दोपहर में छिड़काव से बचें।",
      pa: "ਉੱਚ ਤਾਪਮਾਨ ਦਾ ਪਤਾ ਲਗਾਇਆ। ਸਿੰਚਾਈ ਦੀ ਬਾਰੰਬਾਰਤਾ ਵਧਾਓ ਅਤੇ ਦੁਪਹਿਰ ਦੇ ਸਪਰੇਅ ਤੋਂ ਬਚੋ।",
      gu: "ઊંચા તાપમાનની શોધ. સિંચાઈની આવૃત્તિ વધારો અને બપોરે છંટકાવ ટાળો."
    },
    cold_weather_advice: {
      en: "Cold conditions may stress plants. Protect sensitive crops and reduce watering.",
      hi: "ठंडी स्थिति पौधों को तनाव दे सकती है। संवेदनशील फसलों की रक्षा करें और पानी कम करें।",
      pa: "ਠੰਡੀ ਸਥਿਤੀ ਪੌਧਿਆਂ ਨੂੰ ਤਣਾਅ ਦੇ ਸਕਦੀ ਹੈ। ਸੰਵੇਦਨਸ਼ੀਲ ਫਸਲਾਂ ਦੀ ਰੱਖਿਆ ਕਰੋ ਅਤੇ ਪਾਣੀ ਘੱਟ ਕਰੋ।",
      gu: "ઠંડી પરિસ્થિતિઓ છોડને તણાવ આપી શકે છે. સંવેદનશીલ પાકોનું રક્ષણ કરો અને પાણી ઘટાડો."
    },
    general_weather_advice: {
      en: "Monitor weather conditions regularly for optimal farming decisions.",
      hi: "इष्टतम कृषि निर्णयों के लिए मौसम की स्थिति की नियमित निगरानी करें।",
      pa: "ਸਰਵੋਤਮ ਖੇਤੀ ਫੈਸਲਿਆਂ ਲਈ ਮੌਸਮ ਦੀ ਸਥਿਤੀ ਦੀ ਨਿਯਮਿਤ ਨਿਗਰਾਨੀ ਕਰੋ।",
      gu: "શ્રેષ્ઠ ખેતી નિર્ણયો માટે હવામાન પરિસ્થિતિઓનું નિયમિત નિરીક્ષણ કરો."
    }
  };
  
  return messages[key]?.[language] || messages[key]?.['en'] || key;
}
