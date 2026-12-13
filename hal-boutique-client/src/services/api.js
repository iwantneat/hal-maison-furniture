const API_BASE = import.meta.env.VITE_API_URL || '/api';

export function formatCurrencyVND(amount) {
  const num = Number(amount) || 0;
  return `${num.toLocaleString('vi-VN')} ₫`;
}

export async function apiRequest(endpoint, { method = 'GET', body, headers = {} } = {}) {
  const token = localStorage.getItem('hal_token') || sessionStorage.getItem('hal_token');
  const userId = sessionStorage.getItem('userID') || localStorage.getItem('userID');

  const reqHeaders = {
    'Content-Type': 'application/json',
    ...headers,
  };

  if (token) {
    reqHeaders.Authorization = `Bearer ${token}`;
  }
  if (userId) {
    reqHeaders['user-id'] = userId;
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    method,
    headers: reqHeaders,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const data = await response.json().catch(() => ({
    status: response.status,
    message: 'Không thể xử lý phản hồi từ máy chủ.',
  }));

  return data;
}
