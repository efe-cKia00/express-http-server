# express-http-server

An HTTP server built with TypeScript and Express that serves today's weather forecast for any US location. It uses the [National Weather Service API](https://api.weather.gov/) as its data source.

## Features

- Accepts latitude and longitude coordinates as query parameters
- Returns the short forecast for today (e.g. "Partly Cloudy")
- Returns a temperature characterization: `hot`, `moderate`, or `cold`

## Requirements

- Node.js v18+
- npm

## Setup

```bash
# Install dependencies
npm install
```

## Running the Server

```bash
# Development (live reload)
npm run dev

# Production
npm run build
npm start
```

The server runs on port `3000` by default. To use a different port, set the `PORT` environment variable:

```bash
PORT=8080 npm run dev
```

## API

### `GET /weather`

Returns today's forecast for the given coordinates.

**Query Parameters**

| Parameter | Type   | Required | Description          |
|-----------|--------|----------|----------------------|
| `lat`     | number | Yes      | Latitude (-90 to 90) |
| `lon`     | number | Yes      | Longitude (-180 to 180) |

**Example Request**

```bash
curl "http://localhost:3000/weather?lat=44.8408&lon=-93.4994"
```

**Example Response**

```json
{
  "shortForecast": "Partly Cloudy",
  "temperatureCategory": "moderate"
}
```

**Temperature Categories**

| Category   | Range       |
|------------|-------------|
| `hot`      | 80°F and above |
| `moderate` | 51°F – 79°F |
| `cold`     | 50°F and below |

**Error Responses**

| Status | Reason |
|--------|--------|
| `400`  | Missing or invalid `lat`/`lon` parameters |
| `400`  | Coordinates outside the US (api.weather.gov covers US only) |
| `502`  | Upstream weather API unavailable or returned an error |

## Example Locations

```bash
# Bloomington, MN
curl "http://localhost:3000/weather?lat=44.8408&lon=-93.4994"

# New York, NY
curl "http://localhost:3000/weather?lat=40.7128&lon=-74.0060"

# Fargo, ND
curl "http://localhost:3000/weather?lat=46.8772&lon=-96.7898"

# Los Angeles, CA
curl "http://localhost:3000/weather?lat=34.0522&lon=-118.2437"
```

## Project Structure

```
src/
├── index.ts                  # App entry point
├── routes/
│   └── weather.ts            # GET /weather route handler
├── services/
│   └── weatherService.ts     # api.weather.gov integration
└── types/
    └── weather.ts            # TypeScript interfaces
```

## Notes

- The [api.weather.gov](https://api.weather.gov/) service only covers locations within the United States.
- Forecasts reflect daytime conditions. Near midnight, the API may not yet have a "Today" period — in that case the server falls back to the first available daytime period.
