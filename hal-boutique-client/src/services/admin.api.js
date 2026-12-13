import { apiRequest } from './api';

export function fetchAdminAnalytics() {
  return apiRequest('/admin/analytics');
}

export function uploadProductImagesAPI(filesPayload) {
  return apiRequest('/admin/upload', {
    method: 'POST',
    body: { files: filesPayload },
  });
}

export function createProductAPI(payload) {
  return apiRequest('/products', {
    method: 'POST',
    body: payload,
  });
}

export function updateProductAPI(id, payload) {
  return apiRequest(`/products/${id}`, {
    method: 'PUT',
    body: payload,
  });
}

export function deleteProductAPI(id) {
  return apiRequest(`/products/${id}`, {
    method: 'DELETE',
  });
}

export function updateOrderAdminAPI(id, payload) {
  return apiRequest(`/orders/${id}/status`, {
    method: 'PATCH',
    body: payload,
  });
}

export function fetchConsultationsAPI() {
  return apiRequest('/consultations');
}

export function updateConsultationAPI(id, payload) {
  return apiRequest(`/consultations/${id}`, {
    method: 'PATCH',
    body: payload,
  });
}

export function deleteConsultationAPI(id) {
  return apiRequest(`/consultations/${id}`, {
    method: 'DELETE',
  });
}

export function fetchVouchersAdminAPI() {
  return apiRequest('/admin/vouchers');
}

export function createVoucherAdminAPI(payload) {
  return apiRequest('/admin/vouchers', {
    method: 'POST',
    body: payload,
  });
}

export function updateVoucherAdminAPI(code, payload) {
  return apiRequest(`/admin/vouchers/${encodeURIComponent(code)}`, {
    method: 'PUT',
    body: payload,
  });
}

export function deleteVoucherAdminAPI(code) {
  return apiRequest(`/admin/vouchers/${encodeURIComponent(code)}`, {
    method: 'DELETE',
  });
}

export function fetchUsersAdminAPI() {
  return apiRequest('/admin/users');
}

export function updateUserAdminAPI(id, payload) {
  return apiRequest(`/admin/users/${id}`, {
    method: 'PATCH',
    body: payload,
  });
}

export function createArticleAdminAPI(payload) {
  return apiRequest('/admin/articles', {
    method: 'POST',
    body: payload,
  });
}

export function updateArticleAdminAPI(id, payload) {
  return apiRequest(`/admin/articles/${id}`, {
    method: 'PUT',
    body: payload,
  });
}

export function deleteArticleAdminAPI(id) {
  return apiRequest(`/admin/articles/${id}`, {
    method: 'DELETE',
  });
}

export function readFileAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve({ name: file.name, dataUrl: reader.result });
    reader.onerror = () => reject(new Error(`Không thể đọc tệp ${file.name}`));
    reader.readAsDataURL(file);
  });
}
