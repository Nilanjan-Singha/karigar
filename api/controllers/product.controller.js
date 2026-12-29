import { createProduct, deleteProduct, updateProduct } from '../services/product.service.js';

export async function create(req, res) {
  try {
    const product = await createProduct({ body: req.body || {}, user: req.user, token: req.token });
    res.status(201).json({ product });
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message || 'Could not create listing.' });
  }
}

export async function update(req, res) {
  try {
    const product = await updateProduct({
      id: req.params.id,
      body: req.body || {},
      user: req.user,
      token: req.token,
    });
    res.json({ product });
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message || 'Could not update listing.' });
  }
}

export async function remove(req, res) {
  try {
    const result = await deleteProduct({ id: req.params.id, user: req.user, token: req.token });
    res.json(result);
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message || 'Could not delete listing.' });
  }
}
