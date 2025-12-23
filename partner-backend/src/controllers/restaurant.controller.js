import axios from 'axios';
import { Restaurant } from '../models/Restaurant.js';

const DEFAULT_LOCATION_SERVICE_URL = 'http://127.0.0.1:4300';
const DEFAULT_SEARCH_DELTA = 0.05;

const parseCoordinate = (value) => {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : undefined;
  }

  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number.parseFloat(value);
    return Number.isFinite(parsed) ? parsed : undefined;
  }

  return undefined;
};

const getLocationServiceBase = () => {
  const base = process.env.LOCATION_SERVICE_URL || DEFAULT_LOCATION_SERVICE_URL;
  return base.replace(/\/$/, '');
};

const normaliseMatch = (source, fallbackLat, fallbackLon) => {
  if (!source) {
    return null;
  }

  return {
    name: source.name || source.display_name || '',
    latitude: parseCoordinate(source.latitude ?? source.lat ?? fallbackLat),
    longitude: parseCoordinate(source.longitude ?? source.lon ?? fallbackLon),
    address: source.address || {}
  };
};

const resolveLocationMatch = async ({ near, lat, lon }) => {
  const serviceBase = getLocationServiceBase();

  if (lat && lon) {
    const response = await axios.get(`${serviceBase}/api/v1/locations/reverse`, {
      params: { lat, lon }
    });
    return normaliseMatch(response.data, lat, lon);
  }

  if (near) {
    const response = await axios.get(`${serviceBase}/api/v1/locations/geocode`, {
      params: { q: near, limit: 1 }
    });
    return normaliseMatch(response.data?.results?.[0]);
  }

  return null;
};

const buildLocationFilters = (match) => {
  const filters = [];

  if (!match) {
    return filters;
  }

  const lat = parseCoordinate(match.latitude);
  const lon = parseCoordinate(match.longitude);
  if (Number.isFinite(lat) && Number.isFinite(lon)) {
    const spread = parseCoordinate(process.env.LOCATION_SEARCH_DELTA) ?? DEFAULT_SEARCH_DELTA;
    filters.push({
      'location.latitude': { $gte: lat - spread, $lte: lat + spread },
      'location.longitude': { $gte: lon - spread, $lte: lon + spread }
    });
  }

  const address = match.address || {};
  const city = address.city || address.town || address.village || address.hamlet || address.county || address.state;
  const postalCode = address.postcode;
  const regionFilter = {};

  if (city) {
    regionFilter['location.city'] = city;
  }

  if (postalCode) {
    regionFilter['location.postalCode'] = postalCode;
  }

  if (Object.keys(regionFilter).length > 0) {
    filters.push(regionFilter);
  }

  return filters;
};

const normaliseRestaurantPayload = (payload = {}) => {
  const clone = { ...payload };

  if (clone.location) {
    const location = { ...clone.location };
    const lat = parseCoordinate(location.latitude);
    const lon = parseCoordinate(location.longitude);

    if (Number.isFinite(lat)) {
      location.latitude = lat;
    } else {
      delete location.latitude;
    }

    if (Number.isFinite(lon)) {
      location.longitude = lon;
    } else {
      delete location.longitude;
    }

    clone.location = location;
  }

  return clone;
};

export const listRestaurants = async (req, res) => {
  try {
    const { near } = req.query;
    const lat = req.query.lat;
    const lon = req.query.lon;
    const queryLabel = near || [lat, lon].filter(Boolean).join(', ');

    if (!near && !lat && !lon) {
      const restaurants = await Restaurant.find().lean();
      return res.json(restaurants);
    }

    let locationMatch;
    try {
      locationMatch = await resolveLocationMatch({ near, lat, lon });
    } catch (lookupError) {
      console.error('Location lookup failed', lookupError.response?.data || lookupError.message || lookupError);
      return res.status(502).json({ message: 'Unable to resolve location for restaurant search.' });
    }

    if (!locationMatch) {
      return res.json({
        restaurants: [],
        location: {
          query: queryLabel,
          match: null
        }
      });
    }

    const filters = buildLocationFilters(locationMatch);
    let mongoQuery = {};

    if (filters.length === 1) {
      mongoQuery = filters[0];
    } else if (filters.length > 1) {
      mongoQuery = { $or: filters };
    }

    const restaurants = await Restaurant.find(mongoQuery).lean();

    return res.json({
      restaurants,
      location: {
        query: queryLabel,
        match: locationMatch,
        appliedFilters: mongoQuery
      }
    });
  } catch (error) {
    console.error('Listing restaurants failed', error);
    res.status(500).json({ message: 'Unable to list restaurants.' });
  }
};

export const getRestaurant = async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id).lean();

    if (!restaurant) {
      return res.status(404).json({ message: 'Restaurant not found.' });
    }

    res.json(restaurant);
  } catch (error) {
    console.error('Fetching restaurant failed', error);
    res.status(500).json({ message: 'Unable to fetch restaurant.' });
  }
};

export const createRestaurant = async (req, res) => {
  try {
    const payload = normaliseRestaurantPayload(req.body);
    const restaurant = await Restaurant.create(payload);
    res.status(201).json(restaurant);
  } catch (error) {
    console.error('Creating restaurant failed', error);
    res.status(500).json({ message: 'Unable to create restaurant.' });
  }
};

export const updateMenu = async (req, res) => {
  try {
    const restaurant = await Restaurant.findByIdAndUpdate(
      req.params.id,
      { menu: req.body.menu },
      { new: true }
    );

    if (!restaurant) {
      return res.status(404).json({ message: 'Restaurant not found.' });
    }

    res.json(restaurant);
  } catch (error) {
    console.error('Updating menu failed', error);
    res.status(500).json({ message: 'Unable to update menu.' });
  }
};
