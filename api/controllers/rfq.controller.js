import { createRfq, listRfqs, updateRfqStatus } from '../services/rfq.service.js';

export async function create(req, res) {
  try {
    const rfq = await createRfq({ body: req.body || {}, user: req.user, token: req.token });
    res.status(201).json({ rfq });
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message || 'Could not create RFQ.' });
  }
}

export async function list(req, res) {
  try {
    const rfqs = await listRfqs({ user: req.user, token: req.token });
    res.json({ rfqs });
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message || 'Could not load RFQs.' });
  }
}

export async function updateStatus(req, res) {
  try {
    const rfq = await updateRfqStatus({
      id: req.params.id,
      status: req.body?.status,
      user: req.user,
      token: req.token,
    });
    res.json({ rfq });
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message || 'Could not update RFQ.' });
  }
}
