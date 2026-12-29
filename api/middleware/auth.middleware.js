import { findUserById } from '../models/user.store.js';
import { verifyToken } from '../utils/crypto.js';

export const COOKIE_NAME = 'karigar_token';

function extractToken(req) {
  const auth = req.headers.authorization || '';
  if (auth.startsWith('Bearer ')) return auth.slice(7).trim();
  return req.cookies?.[COOKIE_NAME] || null;
}

export function requireAuth(req, res, next) {
  const payload = verifyToken(extractToken(req));
  if (!payload) return res.status(401).json({ error: 'Not authenticated.' });

  const user = findUserById(payload.sub);
  if (!user) return res.status(401).json({ error: 'User not found.' });

  req.user = user;
  next();
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Forbidden.' });
    }
    next();
  };
}
