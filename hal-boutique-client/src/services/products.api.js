import { apiRequest } from './api';

export function fetchHomeContent() {
  return apiRequest('/content/home');
}

export function fetchCategories() {
  return apiRequest('/products/categories');
}

export function fetchProducts(params = {}) {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, val]) => {
    if (val !== undefined && val !== null && val !== '' && val !== 'all') {
      searchParams.set(key, String(val));
    }
  });
  const qs = searchParams.toString();
  return apiRequest(`/products${qs ? `?${qs}` : ''}`);
}

export function fetchFeaturedCatalog() {
  return apiRequest('/products/featured');
}

export function fetchProductDetail(id) {
  return apiRequest(`/products/${id}`);
}

export function searchProductsAPI(keyword) {
  return apiRequest(`/products?q=${encodeURIComponent(keyword)}`);
}

export function submitProductReview(productId, payload) {
  return apiRequest(`/products/${productId}/reviews`, {
    method: 'POST',
    body: payload,
  });
}

export function fetchArticles() {
  return apiRequest('/content/articles');
}

export function fetchShowrooms() {
  return apiRequest('/content/showrooms');
}

export function fetchVouchers() {
  return apiRequest('/content/vouchers');
}

export function submitConsultation(payload) {
  return apiRequest('/consultations', {
    method: 'POST',
    body: payload,
  });
}

// Admin catalog & consultation endpoints
export function createProductAdmin(payload) {
  return apiRequest('/products', { method: 'POST', body: payload });
}

export function deleteProductAdmin(id) {
  return apiRequest(`/products/${id}`, { method: 'DELETE' });
}

export function fetchConsultationsAdmin() {
  return apiRequest('/consultations');
}
