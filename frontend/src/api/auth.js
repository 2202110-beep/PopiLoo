import client from './client';

export async function login(email, password) {
  const response = await client.post('/auth/login/', { email, password });
  return response.data;
}

export async function register(data) {
  const response = await client.post('/auth/register/', data);
  return response.data;
}

export async function registerPartner(data) {
  const response = await client.post('/auth/register/partner/', data);
  return response.data;
}

export async function refreshToken(refresh) {
  const response = await client.post('/auth/refresh/', { refresh });
  return response.data;
}

export async function logout() {
  try {
    const refresh = localStorage.getItem('loo_refresh');
    if (refresh) {
      await client.post('/auth/logout/', { refresh });
    }
  } catch {
    // Ignore errors on logout
  } finally {
    localStorage.removeItem('loo_access');
    localStorage.removeItem('loo_refresh');
  }
}

export async function forgotPassword(email) {
  const response = await client.post('/auth/password-reset/', { email });
  return response.data;
}
