import axios, { AxiosError } from 'axios';
import { ForecastPeriod, ForecastResponse, PointsResponse, TemperatureCategory, WeatherResult } from '../types/weather';

const BASE_URL = 'https://api.weather.gov';

// Required by api.weather.gov — requests without a User-Agent return 403
const HTTP_HEADERS = {
  'User-Agent': 'express-http-server/1.0',
  'Accept': 'application/geo+json',
};

/**
 * Step 1 — Calls /points/{lat},{lon} and returns the forecast URL
 * plus the human-readable city/state for the given coordinates.
 */
export async function getPointMetadata(  lat: number, lon: number): Promise<{ forecastUrl: string; city: string; state: string }>
{
  // Truncate to 4 decimal places as required by api.weather.gov
  const roundedLat = parseFloat(lat.toFixed(4));
  const roundedLon = parseFloat(lon.toFixed(4));

  try {
    const url = `${BASE_URL}/points/${roundedLat},${roundedLon}`;
    const response = await axios.get<PointsResponse>(url, { headers: HTTP_HEADERS });

    const { forecast, relativeLocation } = response.data.properties;
    const { city, state } = relativeLocation.properties;

    return { forecastUrl: forecast, city, state };
  } catch (error) {
    const axiosError = error as AxiosError;
    if (axiosError.response?.status === 404) {
      throw new Error(
        `Coordinates (${lat}, ${lon}) are probably incorrect or not supported. This service only covers US locations.`
      );
    }
    throw new Error(`Failed to retrieve point metadata: ${axiosError.message}`);
  }
}

/**
 * Step 2 — Calls the forecast URL from Step 1 and returns the "Today" period.
 * Falls back to the first daytime period if no period is explicitly named "Today".
 */
export async function getForecast(forecastUrl: string): Promise<ForecastPeriod>
{
  try {
    const response = await axios.get<ForecastResponse>(forecastUrl, { headers: HTTP_HEADERS });

    const periods = response.data.properties.periods;

    if (!periods || periods.length === 0) {
      throw new Error('No forecast periods returned from the weather API.');
    }

    // Prefer the period explicitly named "Today"
    const todayPeriod = periods.find((p) => p.name === 'Today');
    if (todayPeriod) {
      return todayPeriod;
    }

    // Fallback: use the first daytime period (covers edge case near midnight
    // when the API may not yet have a "Today" period)
    const firstDaytimePeriod = periods.find((p) => p.isDaytime);
    if (firstDaytimePeriod) {
      return firstDaytimePeriod;
    }

    // Last resort: this returns whatever the first period is
    return periods[0];
  } catch (error) {
    const axiosError = error as AxiosError;
    throw new Error(`Failed to retrieve forecast: ${axiosError.message}`);
  }
}

/**
 * Categorizes a temperature (°F) as "hot", "moderate", or "cold".
 *   hot      — 85°F and above
 *   cold     — 45°F and below
 *   moderate — anything in between
 */
export function categorizeTemperature(tempF: number): TemperatureCategory {
  if (tempF >= 85) return 'hot';
  if (tempF <= 45) return 'cold';
  return 'moderate';
}
 
/**
 * Orchestrates Steps 1 and 2 — accepts lat/lon and returns
 * the full WeatherResult ready for the route handler to use.
 */
export async function getWeatherForLocation(lat: number, lon: number): Promise<WeatherResult>
{
  // Retrieve the metadata (forecastUrl, city, and state) of the given coordinate
  const { forecastUrl, city, state } = await getPointMetadata(lat, lon);

  // Retrieve the forecast period of the the given coordinate
  const period = await getForecast(forecastUrl);

  return {
    shortForecast: period.shortForecast,
    temperature: period.temperature,
    temperatureUnit: period.temperatureUnit,
    temperatureCategory: categorizeTemperature(period.temperature),
    location: { city, state },
  };
}