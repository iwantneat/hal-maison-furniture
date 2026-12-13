import { apiRequest } from './api';

export function registerAPI(data) {
  return apiRequest('/auth/register', {
    method: 'POST',
    body: data,
  });
}

export function loginAPI(data) {
  return apiRequest('/auth/login', {
    method: 'POST',
    body: data,
  });
}

export function getInfor() {
  return apiRequest('/auth/me');
}

export function updateInfor(data) {
  return apiRequest('/auth/profile', {
    method: 'PUT',
    body: data,
  });
}

export function changePasswordAPI(data) {
  return apiRequest('/auth/password', {
    method: 'PUT',
    body: data,
  });
}

export function validateVoucherAPI(code, subtotal) {
  return apiRequest('/orders/validate-voucher', {
    method: 'POST',
    body: { code, subtotal },
  });
}

export function checkoutAPI(data) {
  return apiRequest('/orders', {
    method: 'POST',
    body: data,
  });
}

export function getOrdersAPI(all = false) {
  return apiRequest(`/orders${all ? '?all=true' : ''}`);
}

export function cancelOrderAPI(orderId) {
  return apiRequest(`/orders/${orderId}/cancel`, {
    method: 'PATCH',
  });
}

export function updateOrderStatusAdmin(orderId, orderStatus) {
  return apiRequest(`/orders/${orderId}/status`, {
    method: 'PATCH',
    body: { orderStatus },
  });
}
