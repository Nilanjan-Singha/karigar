import { Router } from 'express';
import { create, list, updateStatus } from '../controllers/order.controller.js';
import { requireAuth, requireRole } from '../middleware/auth.middleware.js';

const router = Router();

router.get('/', requireAuth, list);
router.post('/', requireAuth, create);
router.patch('/:id/status', requireAuth, requireRole('artisan', 'trader', 'admin'), updateStatus);

export default router;
