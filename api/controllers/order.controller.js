import { createOrder, listOrders, updateOrderStatus } from '../services/order.service.js';

export async function create(req, res) {
  try {
    const order = await createOrder({ body: req.body || {}, user: req.user, token: req.token });
    res.status(201).json({ order });
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message || 'Could not create order.' });
  }
}

export async function list(req, res) {
  try {
    const orders = await listOrders({ user: req.user, token: req.token });
    res.json({ orders });
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message || 'Could not fetch orders.' });
  }
}

export async function updateStatus(req, res) {
  try {
    const order = await updateOrderStatus({
      id: req.params.id,
      status: req.body?.status,
      user: req.user,
      token: req.token,
    });
    res.json({ order });
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message || 'Could not update order status.' });
  }
}
