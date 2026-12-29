import { supabase } from './supabase.js';

function mapDbProduct(row, categoryNameById) {
  return {
    id: row.id,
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
    maker: row.origin_place ? `${row.origin_place} Studio` : 'Verified Karigar Studio',
    checks: { visited: true, recorded: true, gi: Boolean(row.gi_tag), quality: true },
  };
}

export async function fetchCatalog() {
  const [{ data: catRows, error: catErr }, { data: prodRows, error: prodErr }] = await Promise.all([
    supabase
      .from('categories')
      .select('id, name, short_name, image_url, accent_color, sort_order')
      .order('sort_order', { ascending: true }),
    supabase.from('products').select('*').eq('status', 'active').order('listed_at', { ascending: false }),
  ]);

  if (catErr) throw new Error(catErr.message);
  if (prodErr) throw new Error(prodErr.message);

  const catById = {};
  for (const c of catRows || []) catById[c.id] = c.name;

  return {
    categories: (catRows || []).map((c) => c.name),
    categoryMeta: (catRows || []).map((c) => ({
      id: c.id,
      name: c.name,
      short: c.short_name || c.name,
      image: c.image_url,
      color: c.accent_color,
    })),
    products: (prodRows || []).map((r) => mapDbProduct(r, catById)),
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
