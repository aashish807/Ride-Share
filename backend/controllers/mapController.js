const axios = require('axios');

function buildMapsUrl(endpoint, params) {
  const apiKey = process.env.GOOGLE_MAPS_API_KEY;
  if (!apiKey) {
    // Allow callers to handle missing API key instead of throwing here
    return null;
  }

  const searchParams = new URLSearchParams({
    key: apiKey,
    ...params,
  });

  return `https://maps.googleapis.com/maps/api/${endpoint}?${searchParams.toString()}`;
}

exports.getDistance = async (req, res) => {
  try {
    const { origin, destination } = req.query;
    if (!origin || !destination) {
      return res.status(400).json({ message: 'Origin and destination are required' });
    }

    const url = buildMapsUrl('distancematrix/json', {
      origins: origin,
      destinations: destination,
      units: 'metric',
    });

    // Fallback: when Google API key is not set, compute straight-line distance using Haversine
    if (!url) {
      // origin and destination expected as "lat,lng"
      const parseCoords = (str) => str.split(',').map((s) => Number(s.trim()));
      const [oLat, oLng] = parseCoords(origin);
      const [dLatRaw, dLngRaw] = parseCoords(destination);

      if ([oLat, oLng, dLatRaw, dLngRaw].some((v) => Number.isNaN(v))) {
        return res.status(400).json({ message: 'Invalid origin/destination coordinates for fallback distance' });
      }
      const toRad = (v) => (v * Math.PI) / 180;
      const R = 6371; // km
      const deltaLat = toRad(dLatRaw - oLat);
      const deltaLon = toRad(dLngRaw - oLng);
      const a = Math.sin(deltaLat / 2) * Math.sin(deltaLat / 2)
        + Math.cos(toRad(oLat)) * Math.cos(toRad(dLatRaw)) * Math.sin(deltaLon / 2) * Math.sin(deltaLon / 2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      const distanceKm = R * c;

      const distanceMeters = Math.round(distanceKm * 1000);
      const avgSpeedKmh = 25; // assume average speed
      const durationHours = distanceKm / avgSpeedKmh;
      const durationSeconds = Math.max(30, Math.round(durationHours * 3600));

      const data = {
        status: 'OK',
        rows: [
          {
            elements: [
              {
                status: 'OK',
                distance: { value: distanceMeters, text: `${distanceKm.toFixed(2)} km` },
                duration: { value: durationSeconds, text: `${Math.ceil(durationSeconds / 60)} mins` },
              },
            ],
          },
        ],
        originAddresses: [origin],
        destinationAddresses: [destination],
      };

      return res.json(data);
    }

    const response = await axios.get(url);
    const data = response.data;

    if (data.status !== 'OK') {
      return res.status(400).json({ message: 'Failed to fetch distance', data });
    }

    return res.json(data);
  } catch (error) {
    return res.status(500).json({ message: 'Distance lookup failed', error: error.message });
  }
};

exports.getRoute = async (req, res) => {
  try {
    const { origin, destination } = req.query;
    if (!origin || !destination) {
      return res.status(400).json({ message: 'Origin and destination are required' });
    }

    const url = buildMapsUrl('directions/json', {
      origin,
      destination,
      mode: 'driving',
    });

    if (!url) {
      // Provide a minimal success response so the frontend can still render without an actual polyline
      const data = { status: 'OK', routes: [{ overview_polyline: { points: null } }] };
      return res.json(data);
    }

    const response = await axios.get(url);
    const data = response.data;
    if (data.status !== 'OK') {
      return res.status(400).json({ message: 'Failed to fetch route', data });
    }

    return res.json(data);
  } catch (error) {
    return res.status(500).json({ message: 'Route lookup failed', error: error.message });
  }
};

exports.geocodeAddress = async (req, res) => {
  try {
    const { address } = req.query;
    if (!address) {
      return res.status(400).json({ message: 'Address is required' });
    }

    // Restrict geocoding to Dehradun, Uttarakhand, India
    const addressWithCity = `${address}, Dehradun, Uttarakhand, India`;

    const url = buildMapsUrl('geocode/json', {
      address: addressWithCity,
    });

    // If no Google Maps key is provided, fall back to a small development mapping
    if (!url) {
      // Simple fallback mapping for common Dehradun locations used in the UI
      const fallback = {
        'clement town': { lat: 30.3195, lng: 78.0450 },
        'isbt': { lat: 30.3137, lng: 78.0575 },
        'indira market': { lat: 30.3155, lng: 78.0320 },
      };

      const key = address.toLowerCase().trim();
      const match = fallback[key];
      if (match) {
        const data = {
          results: [
            {
              formatted_address: `${address}, Dehradun, Uttarakhand, India`,
              geometry: { location: { lat: match.lat, lng: match.lng } },
            },
          ],
          status: 'OK',
        };
        return res.json(data);
      }

      return res.status(501).json({ message: 'Google Maps API key not configured and address not in dev fallback list' });
    }

    const response = await axios.get(url);
    const data = response.data;
    if (data.status !== 'OK') {
      return res.status(400).json({ message: 'Failed to geocode address', data });
    }

    return res.json(data);
  } catch (error) {
    return res.status(500).json({ message: 'Geocode lookup failed', error: error.message });
  }
};

