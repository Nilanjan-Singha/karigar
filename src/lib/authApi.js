const TOKEN_KEY = 'karigar_token';
const SESSION_KEY = 'karigar_session';

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY) || '';
}

export function setStoredAuth(user, token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  if (user) localStorage.setItem(SESSION_KEY, JSON.stringify(user));
}

export function clearStoredAuth() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(SESSION_KEY);
}

async function request(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(`/api/auth${path}`, {
    credentials: 'include',
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || 'Request failed.');
    err.status = res.status;
    throw err;
  }
  return data;
}

export async function signupApi({ name, email, password, role }) {
  const data = await request('/signup', {
    method: 'POST',
    body: JSON.stringify({ name, email, password, role }),
  });
  setStoredAuth(data.user, data.token);
  return data;
}

export async function loginApi({ email, password }) {
  const data = await request('/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  setStoredAuth(data.user, data.token);
  return data;
}

export async function logoutApi() {
  try {
    await request('/logout', { method: 'POST' });
  } finally {
    clearStoredAuth();
  }
}

export async function meApi() {
  const data = await request('/me', { method: 'GET' });
  if (data?.user) setStoredAuth(data.user);
  return data.user;
}

export async function updateProfileApi(payload) {
  const data = await request('/profile', {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
  if (data?.user) setStoredAuth(data.user);
  return data.user;
}
