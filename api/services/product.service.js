import crypto from 'node:crypto';
import { createAuthedClient } from '../config/supabase.js';
import { validateProductDraft } from '../lib/schemas.js';
import { createPassportBatch } from './passport.service.js';

function createHttpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

function slugify(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function mapProduct(row, categoryName) {
  return {
    id: row.id,
    title: row.title,
    craft: row.craft,
    category: categoryName || row.category_id,
    materials: row.materials || '',
    notes: row.description || '',
    place: row.origin_place || '',
    state: row.origin_state || 'India',
    priceInr: Number(row.price_inr),
    priceUsd: Number(row.price_usd),
    stock: Number(row.stock ?? 0),
    moq: Number(row.moq ?? 1),
    giTag: Boolean(row.gi_tag),
    status: row.status,
    featured: Boolean(row.featured),
    image: row.image_url,
    date: row.listed_at,
    views: Number(row.views ?? 0),
    saves: Number(row.saves ?? 0),
    offers: Number(row.offers ?? 0),
  };
}

export async function createProduct({ body, user, token }) {
  const check = validateProductDraft(body);
  if (!check.valid) throw createHttpError(400, check.errors[0]);

  const client = createAuthedClient(token);
  const priceInr = Math.max(99, parseInt(body.priceInr, 10) || 999);
  const id = 'KR-' + crypto.randomBytes(3).toString('hex').toUpperCase();
  const categoryName = String(body.category || 'Blue Pottery & Ceramics').trim();

  const row = {
    id,
    seller_id: user.id,
    category_id: slugify(categoryName),
    title: String(body.title).trim(),
    craft: String(body.craft || 'Handcraft').trim(),
    materials: body.materials ? String(body.materials).trim() : null,
    description: body.notes ? String(body.notes).trim() : null,
    origin_place: body.place ? String(body.place).trim() : user.name,
    origin_state: String(body.state || 'Rajasthan').trim(),
    price_inr: priceInr,
    price_usd: Math.round(priceInr / 84),
    stock: Math.max(0, parseInt(body.stock, 10) || 0),
    moq: 1,
    gi_tag: Boolean(body.giTag),
    status: 'pending',
    featured: false,
    image_url: String(body.image || ''),
    gallery: body.image ? [String(body.image)] : [],
    listed_at: new Date().toISOString().slice(0, 10),
  };

  const { data, error } = await client.from('products').insert(row).select('*').single();
  if (error) throw createHttpError(400, error.message || 'Could not create listing.');

  const batchItems = await createPassportBatch({
    productId: data.id,
    sellerId: user.id,
    quantity: 1,
    token,
  });
  const firstTag = batchItems[0] || null;

  return {
    ...mapProduct(data, categoryName),
    passportCode: firstTag?.serial_code || data.id,
    qrHash: firstTag?.qr_hash || null,
  };
}

export async function updateProduct({ id, body, user, token }) {
  const client = createAuthedClient(token);
  const updates = {};

  if (body.title !== undefined) updates.title = String(body.title).trim();
  if (body.category !== undefined) updates.category_id = slugify(body.category);
  if (body.craft !== undefined) updates.craft = String(body.craft).trim();
  if (body.materials !== undefined) updates.materials = String(body.materials).trim();
  if (body.notes !== undefined) updates.description = String(body.notes).trim();
  if (body.priceInr !== undefined) {
    const inr = Math.max(99, parseInt(body.priceInr, 10) || 999);
    updates.price_inr = inr;
    updates.price_usd = Math.round(inr / 84);
  }
  if (body.stock !== undefined) updates.stock = Math.max(0, parseInt(body.stock, 10) || 0);
  if (body.status !== undefined) updates.status = body.status;
  if (body.featured !== undefined) updates.featured = Boolean(body.featured);
  if (body.image !== undefined) {
    updates.image_url = String(body.image || '');
    updates.gallery = body.image ? [String(body.image)] : [];
  }

  const { data, error } = await client
    .from('products')
    .update(updates)
    .eq('id', id)
    .eq('seller_id', user.id)
    .select('*')
    .single();

  if (error) throw createHttpError(400, error.message || 'Could not update listing.');
  return mapProduct(data, body.category);
}

export async function deleteProduct({ id, user, token }) {
  const client = createAuthedClient(token);
  const { error } = await client.from('products').delete().eq('id', id).eq('seller_id', user.id);
  if (error) throw createHttpError(400, error.message || 'Could not delete listing.');
  return { ok: true, id };
}
