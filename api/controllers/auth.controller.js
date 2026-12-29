import { COOKIE_NAME } from '../middleware/auth.middleware.js';
import { loginUser, signupUser, updateUserProfile } from '../services/auth.service.js';

const COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: 'lax',
  path: '/',
  maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
};

export async function signup(req, res) {
  try {
    const result = await signupUser(req.body || {});
    if (result.token) {
      res.cookie(COOKIE_NAME, result.token, COOKIE_OPTIONS);
    }
    res.status(201).json(result);
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message || 'Signup failed.' });
  }
}

export async function login(req, res) {
  try {
    const result = await loginUser(req.body || {});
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
  res.json({ user: req.user });
}

export async function updateProfile(req, res) {
  try {
    const user = await updateUserProfile({ body: req.body || {}, user: req.user, token: req.token });
    res.json({ user });
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message || 'Could not update profile.' });
  }
}
