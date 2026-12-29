import { getStoredToken } from './authApi.js';

async function rfqRequest(path, options = {}) {
  const token = getStoredToken();
  const res = await fetch(`/api/rfqs${path}`, {
    credentials: 'include',
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'RFQ request failed.');
  return data;
}

export async function fetchRfqsApi() {
  const data = await rfqRequest('/', { method: 'GET' });
  return data.rfqs || [];
}

export async function createRfqApi(payload) {
  const data = await rfqRequest('/', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return data.rfq;
}

export async function updateRfqStatusApi(id, status) {
  const data = await rfqRequest(`/${encodeURIComponent(id)}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
  return data.rfq;
}
