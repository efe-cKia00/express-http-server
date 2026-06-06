// Response from GET /points/{lat},{lon}
export interface PointsResponse {
  properties: {
    forecast: string;
    forecastHourly: string;
    relativeLocation: {
      properties: {
        city: string;
        state: string;
      };
    };
  };
}

// A single period in the forecast
export interface ForecastPeriod {
  name: string;
  temperature: number;
  temperatureUnit: string;
  shortForecast: string;
  detailedForecast: string;
  isDaytime: boolean;
}

// Response from GET {forecastUrl}
export interface ForecastResponse {
  properties: {
    periods: ForecastPeriod[];
  };
}
 
export type TemperatureCategory = 'hot' | 'moderate' | 'cold';
 
// The normalized result returned by the weather service
export interface WeatherResult {
  shortForecast: string;
  temperature: number;
  temperatureUnit: string;
  temperatureCategory: TemperatureCategory;
  location: {
    city: string;
    state: string;
  };
}