import axios from 'axios';

const DEFAULT_BASE_URL = 'https://nominatim.openstreetmap.org';
const DEFAULT_LIMIT = 5;

const buildClient = () => {
  const baseURL = (process.env.GEOCODER_BASE_URL || DEFAULT_BASE_URL).replace(/\/$/, '');
  return axios.create({
    baseURL,
    headers: {
      'User-Agent': process.env.GEOCODER_USER_AGENT || 'food-ordering-platform/1.0',
      'Accept-Language': process.env.GEOCODER_LANGUAGE || 'en'
    },
    timeout: 10_000
  });
};

const client = buildClient();

export const geocode = async (req, res) => {
  const query = (req.query.q || '').trim();
  const limit = Number.parseInt(req.query.limit, 10) || DEFAULT_LIMIT;

  if (!query) {
    return res.status(400).json({ message: 'Query parameter "q" is required.' });
  }

  try {
    const response = await client.get('/search', {
      params: {
        format: 'jsonv2',
        q: query,
        limit,
        addressdetails: 1
      }
    });

    const results = response.data.map((entry) => ({
      id: entry.place_id,
      name: entry.display_name,
      latitude: entry.lat,
      longitude: entry.lon,
      address: entry.address
    }));

    res.json({ query, count: results.length, results });
  } catch (error) {
    console.error('Geocoding lookup failed', error.message);
    res.status(502).json({ message: 'Geocoding provider unavailable.' });
  }
};

export const reverseGeocode = async (req, res) => {
  const { lat, lon } = req.query;

  if (!lat || !lon) {
    return res.status(400).json({ message: 'Query parameters "lat" and "lon" are required.' });
  }

  try {
    const response = await client.get('/reverse', {
      params: {
        format: 'jsonv2',
        lat,
        lon,
        addressdetails: 1
      }
    });

    if (!response.data) {
      return res.status(404).json({ message: 'No address found for the given coordinates.' });
    }

    const payload = {
      name: response.data.display_name,
      latitude: response.data.lat,
      longitude: response.data.lon,
      address: response.data.address
    };

    res.json(payload);
  } catch (error) {
    console.error('Reverse geocoding lookup failed', error.message);
    res.status(502).json({ message: 'Reverse geocoding provider unavailable.' });
  }
};
