import crypto from 'node:crypto';
import { createAuthedClient } from '../config/supabase.js';

const RFQ_STATUSES = ['sent', 'quoted', 'sampling', 'po_issued', 'in_transit', 'received', 'closed'];

function createHttpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

function mapRfq(row, imageByProductId = {}) {
  return {
    id: row.id,
    traderId: row.trader_id,
    supplierId: row.supplier_id,
    productId: row.product_id,
    item: row.item_title,
    supplier: row.supplier_name,
    state: row.state,
    qty: Number(row.quantity || 1),
    unitInr: Number(row.target_unit_inr || 0),
    status: row.status || 'sent',
    notes: row.notes || '',
    image: row.product_id ? imageByProductId[row.product_id] || '' : '',
    date: row.created_at ? String(row.created_at).slice(0, 10) : '',
  };
}

export async function createRfq({ body, user, token }) {
  const client = createAuthedClient(token);
  const itemTitle = String(body.item || body.itemTitle || '').trim();
  if (!itemTitle) throw createHttpError(400, 'Item title is required.');

  const qty = Math.max(1, parseInt(body.qty ?? body.quantity, 10) || 20);
  const unitInr = Math.max(1, Number(body.unitInr ?? body.targetUnitInr) || 999);

  // Link directly to the real artisan seller_id when productId is provided
  let supplierId = body.supplierId || null;
  let productId = body.productId || null;
  let supplierName = String(body.supplier || body.supplierName || 'Verified Karigar Studio').trim();

  if (productId) {
    const { data: prod } = await client
      .from('products')
      .select('id, seller_id, origin_place')
      .eq('id', productId)
      .maybeSingle();
    if (prod) {
      supplierId = prod.seller_id || supplierId;
      if (prod.seller_id) {
        const { data: prof } = await client
          .from('profiles')
          .select('name, studio_name')
          .eq('id', prod.seller_id)
          .maybeSingle();
        if (prof) supplierName = prof.studio_name || prof.name || supplierName;
      }
    }
  }

  const row = {
    id: 'RFQ-' + crypto.randomBytes(3).toString('hex').toUpperCase(),
    trader_id: user.id,
    supplier_id: supplierId,
    product_id: productId,
    item_title: itemTitle,
    supplier_name: supplierName,
    state: String(body.state || 'India').trim(),
    quantity: qty,
    target_unit_inr: unitInr,
    status: 'sent',
    notes: body.notes ? String(body.notes).trim() : null,
  };

  const { data, error } = await client.from('rfqs').insert(row).select('*').single();
  if (error) throw createHttpError(400, error.message || 'Could not create RFQ.');

  const imageByProductId = {};
  if (data.product_id) {
    const { data: prod } = await client.from('products').select('id, image_url').eq('id', data.product_id).maybeSingle();
    if (prod?.image_url) imageByProductId[prod.id] = prod.image_url;
  }

  return mapRfq(data, imageByProductId);
}

export async function listRfqs({ user, token }) {
  const client = createAuthedClient(token);
  const col = user.role === 'artisan' ? 'supplier_id' : 'trader_id';
  const { data: rows, error } = await client
    .from('rfqs')
    .select('*')
    .eq(col, user.id)
    .order('created_at', { ascending: false });

  if (error) throw createHttpError(400, error.message || 'Could not load RFQs.');
  if (!rows?.length) return [];

  const productIds = [...new Set(rows.map((r) => r.product_id).filter(Boolean))];
  const imageByProductId = {};
  if (productIds.length > 0) {
    const { data: prods } = await client.from('products').select('id, image_url').in('id', productIds);
    for (const p of prods || []) imageByProductId[p.id] = p.image_url || '';
  }

  return rows.map((r) => mapRfq(r, imageByProductId));
}

export async function updateRfqStatus({ id, status, user, token }) {
  if (!RFQ_STATUSES.includes(status)) throw createHttpError(400, 'Invalid RFQ status.');
  const client = createAuthedClient(token);
  const col = user.role === 'artisan' ? 'supplier_id' : 'trader_id';

  const { data, error } = await client
    .from('rfqs')
    .update({ status })
    .eq('id', id)
    .eq(col, user.id)
    .select('*')
    .single();

  if (error) throw createHttpError(400, error.message || 'Could not update RFQ.');
  return mapRfq(data, {});
}
