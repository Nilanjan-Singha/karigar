import crypto from 'node:crypto';
import { createAuthedClient } from '../config/supabase.js';

const ORDER_STATUSES = ['new', 'confirmed', 'crafting', 'packed', 'shipped', 'delivered', 'cancelled'];

function createHttpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

function mapOrder(row, itemsByOrder = {}, imageByProductId = {}) {
  return {
    id: row.id,
    buyerId: row.buyer_id,
    sellerId: row.seller_id,
    currency: row.currency || 'INR',
    totalInr: Number(row.total_inr || 0),
    totalUsd: Number(row.total_usd || 0),
    status: row.status || 'new',
    shippingAddress: row.shipping_address || null,
    trackingCode: row.tracking_code || null,
    createdAt: row.created_at,
    items: (itemsByOrder[row.id] || []).map((it) => ({
      id: it.id,
      productId: it.product_id,
      title: it.title,
      image: it.product_id ? imageByProductId[it.product_id] || '' : '',
      quantity: Number(it.quantity || 1),
      unitPriceInr: Number(it.unit_price_inr || 0),
      unitPriceUsd: Number(it.unit_price_usd || 0),
    })),
  };
}

export async function createOrder({ body, user, token }) {
  const items = Array.isArray(body.items) ? body.items : [];
  if (!items.length) throw createHttpError(400, 'Cart is empty.');

  const client = createAuthedClient(token);
  const currency = body.currency === 'USD' ? 'USD' : 'INR';
  const totalInr = items.reduce(
    (sum, it) => sum + Number(it.priceInr || it.unitPriceInr || 0) * Math.max(1, Number(it.qty || it.quantity || 1)),
    0
  );
  const totalUsd = Math.round(totalInr / 84);
  const orderId = 'ORD-' + crypto.randomBytes(3).toString('hex').toUpperCase();
  const paymentRef = body.paymentId || 'pay_KRG' + crypto.randomBytes(5).toString('hex').toUpperCase();

  // Attach seller_id from first product if available
  let sellerId = null;
  const firstProdId = items[0]?.id || items[0]?.productId;
  if (firstProdId) {
    const { data: prodRow } = await client.from('products').select('seller_id').eq('id', firstProdId).maybeSingle();
    sellerId = prodRow?.seller_id || null;
  }

  const orderRow = {
    id: orderId,
    buyer_id: user.id,
    seller_id: sellerId,
    currency,
    total_inr: totalInr,
    total_usd: totalUsd,
    status: 'confirmed',
    shipping_address: body.shippingAddress || null,
    tracking_code: paymentRef,
  };

  const { data: createdOrder, error: orderErr } = await client
    .from('orders')
    .insert(orderRow)
    .select('*')
    .single();

  if (orderErr) throw createHttpError(400, orderErr.message || 'Could not create order.');

  const itemRows = items.map((it) => {
    const unitInr = Number(it.priceInr || it.unitPriceInr || 0);
    return {
      order_id: orderId,
      product_id: it.id || it.productId || null,
      title: String(it.title || 'Craft Item'),
      quantity: Math.max(1, Number(it.qty || it.quantity || 1)),
      unit_price_inr: unitInr,
      unit_price_usd: Math.round(unitInr / 84),
    };
  });

  const { data: insertedItems, error: itemsErr } = await client
    .from('order_items')
    .insert(itemRows)
    .select('*');

  if (itemsErr) {
    console.error('[orders] order_items insert failed:', itemsErr.message);
  }

  return mapOrder(createdOrder, { [orderId]: insertedItems || [] });
}

export async function listOrders({ user, token }) {
  const client = createAuthedClient(token);
  const col = user.role === 'artisan' ? 'seller_id' : 'buyer_id';
  const { data: rows, error } = await client
    .from('orders')
    .select('*')
    .eq(col, user.id)
    .order('created_at', { ascending: false });

  if (error) throw createHttpError(400, error.message || 'Could not load orders.');
  if (!rows?.length) return [];

  const orderIds = rows.map((r) => r.id);
  const { data: allItems } = await client.from('order_items').select('*').in('order_id', orderIds);
  const productIds = [...new Set((allItems || []).map((it) => it.product_id).filter(Boolean))];
  const imageByProductId = {};
  if (productIds.length > 0) {
    const { data: prodRows } = await client.from('products').select('id, image_url').in('id', productIds);
    for (const p of prodRows || []) imageByProductId[p.id] = p.image_url || '';
  }

  const itemsByOrder = {};
  for (const it of allItems || []) {
    if (!itemsByOrder[it.order_id]) itemsByOrder[it.order_id] = [];
    itemsByOrder[it.order_id].push(it);
  }

  return rows.map((r) => mapOrder(r, itemsByOrder, imageByProductId));
}

export async function updateOrderStatus({ id, status, user, token }) {
  if (!ORDER_STATUSES.includes(status)) {
    throw createHttpError(400, 'Invalid order status.');
  }
  const client = createAuthedClient(token);
  const { data, error } = await client
    .from('orders')
    .update({ status })
    .eq('id', id)
    .eq('seller_id', user.id)
    .select('*')
    .single();

  if (error) throw createHttpError(400, error.message || 'Could not update order.');
  return mapOrder(data, {});
}
