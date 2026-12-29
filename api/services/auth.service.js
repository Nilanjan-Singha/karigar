import { createAuthedClient, supabase } from '../config/supabase.js';
import { isValidEmail, normalizeRole } from '../utils/crypto.js';
import { generateKarigarId } from './passport.service.js';

function createHttpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

function ensureSupabase() {
  if (!supabase) {
    throw createHttpError(500, 'Supabase is not configured. Check VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY.');
  }
  return supabase;
}

function mapAuthUser(authUser, profile = null) {
  const role = normalizeRole(profile?.role || authUser.user_metadata?.role || 'buyer');
  return {
    id: authUser.id,
    email: profile?.email || authUser.email,
    name: profile?.name || authUser.user_metadata?.name || authUser.email?.split('@')[0] || 'Karigar User',
    role,
    karigarId: profile?.karigar_id || authUser.user_metadata?.karigarId || null,
    phone: profile?.phone || '',
    altPhone: profile?.alt_phone || '',
    bio: profile?.bio || '',
    avatarUrl: profile?.avatar_url || '',
    studioName: profile?.studio_name || '',
    craftSpecialty: profile?.craft_specialty || '',
    state: profile?.state || '',
    gstNo: profile?.gst_no || '',
    iecCode: profile?.iec_code || '',
    verified: Boolean(profile?.verified),
    createdAt: profile?.created_at || authUser.created_at,
  };
}

const PROFILE_SELECT = 'id, email, name, role, karigar_id, phone, alt_phone, bio, avatar_url, studio_name, craft_specialty, state, gst_no, iec_code, verified, created_at';

async function syncProfile(authUser, accessToken, extra = {}) {
  const client = createAuthedClient(accessToken) || supabase;
  if (!client || !authUser) return null;
  try {
    const role = normalizeRole(extra.role || authUser.user_metadata?.role || 'buyer');
    const payload = {
      id: authUser.id,
      email: authUser.email,
      name: extra.name || authUser.user_metadata?.name || authUser.email?.split('@')[0] || 'Karigar User',
      role,
    };
    if (role === 'artisan') {
      payload.karigar_id = extra.karigarId || authUser.user_metadata?.karigarId || generateKarigarId();
    }
    const { data, error } = await client
      .from('profiles')
      .upsert(payload, { onConflict: 'id' })
      .select(PROFILE_SELECT)
      .single();
    if (error) return null;
    return data;
  } catch {
    return null;
  }
}

async function fetchProfile(userId, accessToken) {
  const client = createAuthedClient(accessToken) || supabase;
  if (!client || !userId) return null;
  try {
    const { data, error } = await client
      .from('profiles')
      .select(PROFILE_SELECT)
      .eq('id', userId)
      .maybeSingle();
    if (error) return null;
    return data;
  } catch {
    return null;
  }
}

export async function updateUserProfile({ body, user, token }) {
  const client = createAuthedClient(token) || supabase;
  const updates = {};
  if (body.name !== undefined) updates.name = String(body.name).trim() || user.name;
  if (body.phone !== undefined) updates.phone = String(body.phone).trim();
  if (body.altPhone !== undefined) updates.alt_phone = String(body.altPhone).trim();
  if (body.bio !== undefined) updates.bio = String(body.bio).trim();
  if (body.avatarUrl !== undefined) updates.avatar_url = String(body.avatarUrl || '');
  if (body.studioName !== undefined) updates.studio_name = String(body.studioName).trim();
  if (body.craftSpecialty !== undefined) updates.craft_specialty = String(body.craftSpecialty).trim();
  if (body.state !== undefined) updates.state = String(body.state).trim();
  if (body.gstNo !== undefined) updates.gst_no = String(body.gstNo).trim();
  if (body.iecCode !== undefined) updates.iec_code = String(body.iecCode).trim();

  const { data, error } = await client
    .from('profiles')
    .update(updates)
    .eq('id', user.id)
    .select(PROFILE_SELECT)
    .single();

  if (error) throw createHttpError(400, error.message || 'Could not update profile.');
  return {
    ...user,
    name: data.name,
    phone: data.phone || '',
    altPhone: data.alt_phone || '',
    bio: data.bio || '',
    avatarUrl: data.avatar_url || '',
    studioName: data.studio_name || '',
    craftSpecialty: data.craft_specialty || '',
    state: data.state || '',
    gstNo: data.gst_no || '',
    iecCode: data.iec_code || '',
    karigarId: data.karigar_id || user.karigarId,
    verified: Boolean(data.verified),
  };
}

export async function signupUser({ name, email, password, role }) {
  const client = ensureSupabase();
  const cleanName = String(name || '').trim();
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanPw = String(password || '');
  const cleanRole = normalizeRole(String(role || 'buyer').toLowerCase());

  if (!cleanName) throw createHttpError(400, 'Please enter your name or studio name.');
  if (!isValidEmail(cleanEmail)) throw createHttpError(400, 'Please enter a valid email address.');
  if (cleanPw.length < 6) throw createHttpError(400, 'Password must be at least 6 characters.');

  const { data, error } = await client.auth.signUp({
    email: cleanEmail,
    password: cleanPw,
    options: { data: { name: cleanName, role: cleanRole } },
  });

  if (error) {
    const msg = error.message || 'Signup failed.';
    const status = /already registered|already exists/i.test(msg) ? 409 : 400;
    throw createHttpError(status, msg);
  }

  if (!data?.user) {
    throw createHttpError(500, 'Could not create user account.');
  }

  const token = data.session?.access_token || null;
  const profile = token ? await syncProfile(data.user, token, { name: cleanName, role: cleanRole }) : null;

  return {
    user: mapAuthUser(data.user, profile),
    token,
    needsEmailConfirmation: !token,
  };
}

export async function loginUser({ email, password }) {
  const client = ensureSupabase();
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanPw = String(password || '');

  if (!isValidEmail(cleanEmail) || !cleanPw) {
    throw createHttpError(400, 'Please enter a valid email and password.');
  }

  const { data, error } = await client.auth.signInWithPassword({
    email: cleanEmail,
    password: cleanPw,
  });

  if (error || !data?.user || !data?.session?.access_token) {
    throw createHttpError(401, error?.message || 'Wrong email or password.');
  }

  const token = data.session.access_token;
  let profile = await fetchProfile(data.user.id, token);
  if (!profile) {
    profile = await syncProfile(data.user, token);
  }

  return {
    user: mapAuthUser(data.user, profile),
    token,
  };
}

export async function getUserFromToken(token) {
  if (!token) return null;
  const client = ensureSupabase();
  const { data, error } = await client.auth.getUser(token);
  if (error || !data?.user) return null;

  const profile = await fetchProfile(data.user.id, token);
  return mapAuthUser(data.user, profile);
}
