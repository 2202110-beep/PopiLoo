import apiClient from './client';

export async function login(email, password) {
  const response = await apiClient.post('/auth/login/', { email, password });
  return response.data;
}

export async function register(data) {
  const response = await apiClient.post('/auth/register/', data);
  return response.data;
}

export async function refreshToken(refresh) {
  const response = await apiClient.post('/auth/token/refresh/', { refresh });
  return response.data;
}

export async function getProfile() {
  const response = await apiClient.get('/user/me/');
  return response.data;
}

export async function updateProfile(data) {
  const response = await apiClient.patch('/user/me/', data);
  return response.data;
}

export async function changePassword(data) {
  const response = await apiClient.post('/auth/change-password/', data);
  return response.data;
}
