import client from './client';

export async function getDashboardStats() {
  const response = await client.get('/partner/dashboard/');
  return response.data;
}

export async function getBusiness() {
  const response = await client.get('/partner/business/');
  return response.data;
}

export async function createBusiness(data) {
  const response = await client.post('/partner/business/', data);
  return response.data;
}

export async function updateBusiness(id, data) {
  const response = await client.put(`/partner/business/${id}/`, data);
  return response.data;
}

export async function getBathroom() {
  const response = await client.get('/partner/bathroom/');
  return response.data;
}

export async function createBathroom(data) {
  const response = await client.post('/partner/bathroom/', data);
  return response.data;
}

export async function updateBathroom(id, data) {
  const response = await client.put(`/partner/bathroom/${id}/`, data);
  return response.data;
}

export async function uploadBathroomPhoto(id, formData) {
  const response = await client.post(`/partner/bathroom/${id}/photos/`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
}

export async function deleteBathroomPhoto(photoId) {
  const response = await client.delete(`/partner/photos/${photoId}/`);
  return response.data;
}

export async function getBathroomQR() {
  const response = await client.get('/partner/bathroom/qr/');
  return response.data;
}

export async function getWithdrawals() {
  const response = await client.get('/partner/withdrawals/');
  return response.data;
}

export async function requestWithdrawal(data) {
  const response = await client.post('/partner/withdrawals/', data);
  return response.data;
}

export async function uploadDocument(businessId, formData) {
  const response = await client.post(`/partner/business/${businessId}/documents/`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
}

export async function getReviews() {
  const response = await client.get('/reviews/mine/');
  return response.data;
}

export const getPartnerReviews = getReviews;
