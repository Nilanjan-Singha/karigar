import { getStoredToken } from './authApi.js';

async function productRequest(path, options = {}) {
  const token = getStoredToken();
  const res = await fetch(`/api/products${path}`, {
    credentials: 'include',
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Listing request failed.');
  return data;
}

export async function createProductApi(draft) {
  const data = await productRequest('/', {
    method: 'POST',
    body: JSON.stringify(draft),
  });
  return data.product;
}

export async function updateProductApi(id, draft) {
  const data = await productRequest(`/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(draft),
  });
  return data.product;
}

export async function deleteProductApi(id) {
  return productRequest(`/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}
