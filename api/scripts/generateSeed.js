import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CATEGORIES, CATEGORY_META, PRODUCTS } from '../../src/lib/mockData.js';
import { PRODUCT_TYPE_MAP } from '../../src/lib/schemas.js';
import { SCHEMES } from '../../src/lib/schemesData.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_FILE = path.join(__dirname, '..', '..', 'supabase', 'seed.sql');

function slugify(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function esc(val) {
  if (val === null || val === undefined) return 'null';
  return `'${String(val).replace(/'/g, "''")}'`;
}

function escJson(val) {
  return `'${JSON.stringify(val ?? []).replace(/'/g, "''")}'::jsonb`;
}

const lines = [
  '-- Karigar — Seed Data (Generated from src/lib/mockData.js & src/lib/schemesData.js)',
  '-- Run in Supabase SQL Editor after supabase/schema.sql',
  '',
  '-- 1. Categories',
];

CATEGORIES.forEach((cat, idx) => {
  const id = slugify(cat);
  const meta = CATEGORY_META.find((m) => m.name === cat) || {};
  lines.push(
    `insert into public.categories (id, name, short_name, image_url, accent_color, sort_order) values (${esc(id)}, ${esc(cat)}, ${esc(meta.short || cat)}, ${esc(meta.image || null)}, ${esc(meta.color || null)}, ${idx}) on conflict (id) do update set name = excluded.name, short_name = excluded.short_name, image_url = excluded.image_url, accent_color = excluded.accent_color, sort_order = excluded.sort_order;`
  );
});

lines.push('', '-- 2. Product Types');
for (const [catName, types] of Object.entries(PRODUCT_TYPE_MAP)) {
  const catId = slugify(catName);
  for (const typeName of types) {
    const id = `${catId}--${slugify(typeName)}`;
    lines.push(
      `insert into public.product_types (id, category_id, name) values (${esc(id)}, ${esc(catId)}, ${esc(typeName)}) on conflict (id) do update set name = excluded.name;`
    );
  }
}

lines.push('', '-- 3. Products');
for (const p of PRODUCTS) {
  const catId = slugify(p.category);
  const priceInr = Number(p.priceInr || 999);
  const priceUsd = Number(p.priceUsd || Math.round(priceInr / 84));
  const stock = Number(p.stock ?? 10);
  const moq = Number(p.moq ?? 1);
  const giTag = Boolean(p.giTag);
  const listedAt = p.date || '2026-12-29';
  lines.push(
    `insert into public.products (id, category_id, title, craft, materials, description, origin_place, origin_state, price_inr, price_usd, stock, moq, gi_tag, status, featured, image_url, gallery, listed_at) values (${esc(p.id)}, ${esc(catId)}, ${esc(p.title)}, ${esc(p.craft || 'Handcraft')}, ${esc(p.materials || null)}, ${esc(p.notes || null)}, ${esc(p.place || null)}, ${esc(p.state || 'India')}, ${priceInr}, ${priceUsd}, ${stock}, ${moq}, ${giTag}, 'active', false, ${esc(p.image)}, ${escJson(p.image ? [p.image] : [])}, ${esc(listedAt)}) on conflict (id) do update set title = excluded.title, category_id = excluded.category_id, price_inr = excluded.price_inr, price_usd = excluded.price_usd, stock = excluded.stock, gi_tag = excluded.gi_tag, image_url = excluded.image_url;`
  );
}

lines.push('', '-- 4. Government Schemes');
for (const s of SCHEMES) {
  lines.push(
    `insert into public.schemes (id, name, name_hi, level, status, summary, benefits, documents, apply_url) values (${esc(s.id)}, ${esc(s.name)}, ${esc(s.hi || null)}, ${esc(s.level)}, ${esc(s.status || 'Open')}, ${esc(s.summary)}, ${escJson(s.benefits || [])}, ${escJson(s.docs || [])}, ${esc(s.applyUrl || null)}) on conflict (id) do update set name = excluded.name, summary = excluded.summary, benefits = excluded.benefits, documents = excluded.documents, apply_url = excluded.apply_url;`
  );
}

lines.push('');
fs.writeFileSync(OUT_FILE, lines.join('\n'), 'utf8');
console.log(`Generated ${OUT_FILE} with ${CATEGORIES.length} categories, ${PRODUCTS.length} products, ${SCHEMES.length} schemes.`);
