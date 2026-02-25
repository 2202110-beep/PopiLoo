import apiClient from './client';

/**
 * Get nearby bathrooms by coordinates.
 * @param {number} lat
 * @param {number} lng
 * @param {number} radius - radius in km, default 5
 */
export async function getNearbyBathrooms(lat, lng, radius = 5) {
  const response = await apiClient.get('/bathrooms/', {
    params: { lat, lng, radius },
  });
  return response.data;
}

/**
 * Get full detail of a specific bathroom.
 * @param {string|number} id
 */
export async function getBathroomDetail(id) {
  const response = await apiClient.get(`/bathrooms/${id}/`);
  return response.data;
}

/**
 * Process a QR scan token and deduct balance.
 * @param {string} token - QR code token string
 */
export async function scanQR(token) {
  const response = await apiClient.post('/bathrooms/scan/', { token });
  return response.data;
}

/**
 * Search bathrooms with filters.
 * @param {string} query - text search
 * @param {object} filters - { price_max, rating_min, amenities, lat, lng }
 */
export async function searchBathrooms(query, filters = {}) {
  const response = await apiClient.get('/bathrooms/', {
    params: {
      search: query,
      ...filters,
    },
  });
  return response.data;
}

/**
 * Get reviews for a bathroom.
 * @param {string|number} bathroomId
 */
export async function getReviews(bathroomId) {
  const response = await apiClient.get(`/bathrooms/${bathroomId}/reviews/`);
  return response.data;
}

/**
 * Submit a review for a bathroom.
 * @param {string|number} bathroomId
 * @param {object} data - { rating, comment }
 */
export async function submitReview(bathroomId, data) {
  const response = await apiClient.post(`/reviews/bathroom/${bathroomId}/create/`, data);
  return response.data;
}

export async function getBathroomHistory() {
  const response = await apiClient.get('/user/history/');
  return response.data;
}
