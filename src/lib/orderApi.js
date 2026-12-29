import { getStoredToken } from './authApi.js';

async function orderRequest(path, options = {}) {
  const token = getStoredToken();
  const res = await fetch(`/api/orders${path}`, {
    credentials: 'include',
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Order request failed.');
  return data;
}

export async function createOrderApi(payload) {
  const data = await orderRequest('/', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return data.order;
}

export async function fetchOrdersApi() {
  const data = await orderRequest('/', { method: 'GET' });
  return data.orders || [];
}

export async function updateOrderStatusApi(id, status) {
  const data = await orderRequest(`/${encodeURIComponent(id)}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
  return data.order;
}
