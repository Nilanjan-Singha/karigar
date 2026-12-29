import { getUserFromToken } from '../services/auth.service.js';

export const COOKIE_NAME = 'karigar_token';

function extractToken(req) {
  const auth = req.headers.authorization || '';
  if (auth.startsWith('Bearer ')) return auth.slice(7).trim();
  return req.cookies?.[COOKIE_NAME] || null;
}

export async function requireAuth(req, res, next) {
  try {
    const token = extractToken(req);
    const user = await getUserFromToken(token);
    if (!user) return res.status(401).json({ error: 'Not authenticated.' });
    req.user = user;
    req.token = token;
    next();
  } catch {
    res.status(401).json({ error: 'Not authenticated.' });
  }
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Forbidden.' });
    }
    next();
  };
}
