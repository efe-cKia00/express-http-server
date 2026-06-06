import { Router, Request, Response } from 'express';
import { getWeatherForLocation } from '../services/weatherService';

const router = Router();

/**
 * GET /weather?lat={lat}&lon={lon}
 *
 * Returns the short forecast and temperature category for today
 * at the given coordinates.
 *
 * Example: /weather?lat=46.8772&lon=-96.7898
 */
router.get('/', async (req: Request, res: Response) => {
  const { lat, lon } = req.query;

  // Step 15 — Validate presence
  if (lat === undefined || lon === undefined) {
    res.status(400).json({
      error: 'Missing required query parameters: lat and lon',
    });
    return;
  }

  // Step 15 — Validate numeric values
  const latNum = parseFloat(lat as string);
  const lonNum = parseFloat(lon as string);

  if (isNaN(latNum) || isNaN(lonNum)) {
    res.status(400).json({
      error: 'Query parameters lat and lon must be valid numbers',
    });
    return;
  }

  // Step 15 — Validate coordinate ranges (U.S.A ranges)
  if (latNum < -90 || latNum > 90) {
    res.status(400).json({ error: 'lat must be between -90 and 90' });
    return;
  }
  if (lonNum < -180 || lonNum > 180) {
    res.status(400).json({ error: 'lon must be between -180 and 180' });
    return;
  }

  try {
    const result = await getWeatherForLocation(latNum, lonNum);

    // Step 17 — Return the response
    res.status(200).json({
      shortForecast: result.shortForecast,
      temperatureCategory: result.temperatureCategory,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'An unexpected error occurred';

    // Surface US-only / not-found errors as 400, everything else as 502
    if (message.toLowerCase().includes('not supported')) {
      res.status(400).json({ error: message });
    } else {
      res.status(502).json({ error: `Weather service error: ${message}` });
    }
  }
});

export default router;