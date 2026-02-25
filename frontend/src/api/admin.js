import client from './client';

export async function getAdminDashboard() {
  const response = await client.get('/admin/dashboard/');
  return response.data;
}

export async function getApplications(status = 'pending') {
  const response = await client.get('/partner/applications/', {
    params: { status },
  });
  return response.data;
}

export async function approveApplication(id) {
  const response = await client.post(`/partner/applications/${id}/approve/`);
  return response.data;
}

export async function rejectApplication(id, reason) {
  const response = await client.post(`/partner/applications/${id}/reject/`, { reason });
  return response.data;
}

export async function getUsers(filters = {}) {
  const response = await client.get('/user/list/', { params: filters });
  return response.data;
}

export async function suspendUser(id) {
  const response = await client.post(`/user/${id}/suspend/`);
  return response.data;
}

export async function unsuspendUser(id) {
  const response = await client.post(`/user/${id}/unsuspend/`);
  return response.data;
}

export async function getAdminBathrooms(status = '') {
  const response = await client.get('/admin/bathrooms/', { params: status ? { status } : {} });
  return response.data;
}

export async function getAllTransactions(filters = {}) {
  const response = await client.get('/payments/admin/transactions/', { params: filters });
  return response.data;
}

export async function approveWithdrawal(id) {
  const response = await client.post(`/partner/withdrawals/${id}/approve/`);
  return response.data;
}

export async function getReports() {
  const response = await client.get('/admin/reports/');
  return response.data;
}
