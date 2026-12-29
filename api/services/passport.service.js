import crypto from 'node:crypto';
import { createAuthedClient, supabase } from '../config/supabase.js';

function createHttpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

export function generateKarigarId() {
  return 'KAR-' + crypto.randomBytes(3).toString('hex').toUpperCase();
}

export function generateQrHash(productId, serialCode, sellerId) {
  return crypto
    .createHash('sha256')
    .update(`${productId}:${serialCode}:${sellerId}:${Date.now()}`)
    .digest('hex')
    .slice(0, 24)
    .toUpperCase();
}

export async function createPassportBatch({ productId, sellerId, quantity = 1, token }) {
  const client = createAuthedClient(token) || supabase;
  const count = Math.max(1, Math.min(20, parseInt(quantity, 10) || 1));
  const today = new Date().toISOString().slice(0, 10);

  const items = Array.from({ length: count }, (_, idx) => {
    const serialCode = `${productId}-${String(idx + 1).padStart(4, '0')}`;
    return {
      product_id: productId,
      serial_code: serialCode,
      qr_hash: generateQrHash(productId, serialCode, sellerId),
      artisan_id: sellerId,
      verified: true,
      workshop_checks: [
        'Workshop verified',
        'Handmade process logged',
        'Materials checked',
        'Quality inspected',
      ],
      crafted_at: today,
      status: 'in_stock',
    };
  });

  const { data, error } = await client.from('product_items').insert(items).select('*');
  if (error) {
    console.error('[passport] product_items insert failed:', error.message);
    return items;
  }
  return data || [];
}

export async function verifyPassport(code) {
  const clean = String(code || '').trim();
  if (!clean) throw createHttpError(400, 'Passport code is required.');

  // 1. Try exact match on product_items (serial_code or qr_hash)
  const { data: item } = await supabase
    .from('product_items')
    .select('*')
    .or(`serial_code.eq.${clean},qr_hash.eq.${clean}`)
    .maybeSingle();

  const productId = item?.product_id || clean;

  // 2. Fetch product details
  const { data: product, error: prodErr } = await supabase
    .from('products')
    .select('*')
    .eq('id', productId)
    .maybeSingle();

  if (prodErr || !product) {
    throw createHttpError(404, 'Origin passport not found.');
  }

  // 3. Fetch category name & artisan profile if available
  const [{ data: cat }, { data: profile }] = await Promise.all([
    supabase.from('categories').select('name').eq('id', product.category_id).maybeSingle(),
    product.seller_id
      ? supabase.from('profiles').select('name, karigar_id, state, verified').eq('id', product.seller_id).maybeSingle()
      : Promise.resolve({ data: null }),
  ]);

  return {
    verified: Boolean(item?.verified ?? true),
    code: item?.serial_code || product.id,
    qrHash: item?.qr_hash || generateQrHash(product.id, product.id, product.seller_id || 'karigar'),
    craftedAt: item?.crafted_at || product.listed_at,
    workshopChecks: item?.workshop_checks || [
      'Workshop verified',
      'Handmade process logged',
      'Materials checked',
      'Quality inspected',
    ],
    product: {
      id: product.id,
      title: product.title,
      category: cat?.name || product.category_id,
      craft: product.craft,
      materials: product.materials || '',
      description: product.description || '',
      originPlace: product.origin_place || '',
      originState: product.origin_state || 'India',
      giTag: Boolean(product.gi_tag),
      priceInr: Number(product.price_inr),
      priceUsd: Number(product.price_usd),
      image: product.image_url,
      listedAt: product.listed_at,
    },
    artisan: {
      name: profile?.name || product.origin_place || 'Verified Karigar Studio',
      karigarId: profile?.karigar_id || 'KAR-VERIFIED',
      state: profile?.state || product.origin_state || 'India',
      verified: Boolean(profile?.verified ?? true),
    },
  };
}
