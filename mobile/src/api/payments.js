import apiClient from './client';

/**
 * Get the authenticated user's wallet balance and info.
 * Returns { balance, currency, ... }
 */
export async function getWallet() {
  const response = await apiClient.get('/payments/wallet/');
  return response.data;
}

/**
 * Recharge wallet with a specified amount and payment method.
 * @param {number} amount - amount in MXN
 * @param {string} method - 'card' | 'oxxo' | 'spei'
 */
export async function rechargeWallet(amount, method) {
  const response = await apiClient.post('/payments/recharge/', { amount, method });
  return response.data;
}

/**
 * Get full usage + recharge history.
 * Returns paginated list of transactions.
 * @param {object} params - { type: 'use'|'recharge', page }
 */
export async function getHistory(params = {}) {
  const response = await apiClient.get('/user/history/', { params });
  return response.data;
}

/**
 * Get transaction history (alias for getHistory).
 */
export async function getTransactions(params = {}) {
  const response = await apiClient.get('/payments/transactions/', { params });
  return response.data;
}
