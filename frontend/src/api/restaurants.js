import { partnerApi } from './client.js';

export const listRestaurants = async (params) => {
  const config = {};

  if (params && Object.keys(params).length > 0) {
    config.params = params;
  }

  const { data } = await partnerApi.get('/restaurants', config);

  if (Array.isArray(data)) {
    return { restaurants: data, location: null };
  }

  return {
    restaurants: Array.isArray(data?.restaurants) ? data.restaurants : [],
    location: data?.location || null
  };
};

export const getRestaurant = async (id) => {
  const { data } = await partnerApi.get(`/restaurants/${id}`);
  return data;
};

export const createRestaurant = async (payload) => {
  const { data } = await partnerApi.post('/restaurants', payload);
  return data;
};

export const updateRestaurantMenu = async (id, menu) => {
  const { data } = await partnerApi.put(`/restaurants/${id}/menu`, { menu });
  return data;
};
