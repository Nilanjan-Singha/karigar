import { COOKIE_NAME } from '../middleware/auth.middleware.js';
import { loginUser, signupUser } from '../services/auth.service.js';
import { publicUser } from '../utils/crypto.js';

const COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: 'lax',
  path: '/',
  maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
};

export function signup(req, res) {
  try {
    const result = signupUser(req.body || {});
    res.cookie(COOKIE_NAME, result.token, COOKIE_OPTIONS);
    res.status(201).json(result);
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message || 'Signup failed.' });
  }
}

export function login(req, res) {
  try {
    const result = loginUser(req.body || {});
    res.cookie(COOKIE_NAME, result.token, COOKIE_OPTIONS);
    res.json(result);
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message || 'Login failed.' });
  }
}

export function logout(_req, res) {
  res.clearCookie(COOKIE_NAME, { path: '/' });
  res.json({ ok: true });
}

export function me(req, res) {
  res.json({ user: publicUser(req.user) });
}
