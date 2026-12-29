import crypto from 'node:crypto';
import { findAllUsers, findUserByEmail, saveAllUsers } from '../models/user.store.js';
import {
  hashPassword,
  isValidEmail,
  normalizeRole,
  publicUser,
  signToken,
  verifyPassword,
} from '../utils/crypto.js';

function createHttpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

export function signupUser({ name, email, password, role }) {
  const cleanName = String(name || '').trim();
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanPw = String(password || '');
  const cleanRole = normalizeRole(String(role || 'buyer').toLowerCase());

  if (!cleanName) throw createHttpError(400, 'Please enter your name or studio name.');
  if (!isValidEmail(cleanEmail)) throw createHttpError(400, 'Please enter a valid email address.');
  if (cleanPw.length < 6) throw createHttpError(400, 'Password must be at least 6 characters.');

  if (findUserByEmail(cleanEmail)) {
    throw createHttpError(409, 'An account with this email already exists. Log in instead.');
  }

  const users = findAllUsers();
  const newUser = {
    id: 'U-' + crypto.randomBytes(4).toString('hex').toUpperCase(),
    name: cleanName,
    email: cleanEmail,
    role: cleanRole,
    passwordHash: hashPassword(cleanPw),
    createdAt: new Date().toISOString(),
  };

  saveAllUsers([...users, newUser]);
  return { user: publicUser(newUser), token: signToken(newUser) };
}

export function loginUser({ email, password }) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanPw = String(password || '');

  if (!isValidEmail(cleanEmail) || !cleanPw) {
    throw createHttpError(400, 'Please enter a valid email and password.');
  }

  const match = findUserByEmail(cleanEmail);
  if (!match || !verifyPassword(cleanPw, match.passwordHash)) {
    throw createHttpError(401, 'Wrong email or password.');
  }

  return { user: publicUser(match), token: signToken(match) };
}
