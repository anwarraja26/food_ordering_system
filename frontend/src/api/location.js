import { locationApi } from './client.js';

export const geocode = async (query, limit = 5) => {
  if (!query || !query.trim()) {
    throw new Error('Query is required for geocoding.');
  }

  const response = await locationApi.get('/locations/geocode', {
    params: { q: query.trim(), limit }
  });

  return response.data;
};

export const reverseGeocode = async ({ latitude, longitude }) => {
  if (typeof latitude === 'undefined' || typeof longitude === 'undefined') {
    throw new Error('Latitude and longitude are required for reverse geocoding.');
  }

  const response = await locationApi.get('/locations/reverse', {
    params: { lat: latitude, lon: longitude }
  });

  return response.data;
};
