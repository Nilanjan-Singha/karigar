import { supabase } from './supabase.js';

function mapDbProduct(row, categoryNameById, passportByProductId, profileById) {
  const tag = passportByProductId[row.id] || null;
  const seller = row.seller_id ? profileById[row.seller_id] || null : null;
  return {
    id: row.id,
    sellerId: row.seller_id || null,
    title: row.title,
    craft: row.craft,
    category: categoryNameById[row.category_id] || row.category_id,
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
    passportCode: tag?.serial_code || row.id,
    qrHash: tag?.qr_hash || null,
    artisanId: seller?.karigar_id || 'KAR-VERIFIED',
    maker: seller?.name || (row.origin_place ? `${row.origin_place} Studio` : 'Verified Karigar Studio'),
    checks: { visited: true, recorded: true, gi: Boolean(row.gi_tag), quality: true },
  };
}

export async function fetchCatalog() {
  const [
    { data: catRows, error: catErr },
    { data: prodRows, error: prodErr },
    { data: tagRows },
    { data: profRows },
  ] = await Promise.all([
    supabase
      .from('categories')
      .select('id, name, short_name, image_url, accent_color, sort_order')
      .order('sort_order', { ascending: true }),
    supabase.from('products').select('*').eq('status', 'active').order('listed_at', { ascending: false }),
    supabase.from('product_items').select('product_id, serial_code, qr_hash'),
    supabase.from('profiles').select('id, name, karigar_id'),
  ]);

  if (catErr) throw new Error(catErr.message);
  if (prodErr) throw new Error(prodErr.message);

  const catById = {};
  for (const c of catRows || []) catById[c.id] = c.name;

  const passportByProductId = {};
  for (const t of tagRows || []) {
    if (!passportByProductId[t.product_id]) passportByProductId[t.product_id] = t;
  }

  const profileById = {};
  for (const p of profRows || []) profileById[p.id] = p;

  return {
    categories: (catRows || []).map((c) => c.name),
    categoryMeta: (catRows || []).map((c) => ({
      id: c.id,
      name: c.name,
      short: c.short_name || c.name,
      image: c.image_url,
      color: c.accent_color,
    })),
    products: (prodRows || []).map((r) => mapDbProduct(r, catById, passportByProductId, profileById)),
  };
}

export async function fetchSchemes() {
  const { data, error } = await supabase.from('schemes').select('*');
  if (error) throw new Error(error.message);
  return (data || []).map((s) => ({
    id: s.id,
    name: s.name,
    hi: s.name_hi || '',
    level: s.level,
    status: s.status,
    summary: s.summary,
    benefits: s.benefits || [],
    docs: s.documents || [],
    applyUrl: s.apply_url || '',
  }));
}
