import { verifyPassport } from '../services/passport.service.js';

export async function verify(req, res) {
  try {
    const passport = await verifyPassport(req.params.code);
    res.json({ passport });
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message || 'Verification failed.' });
  }
}
