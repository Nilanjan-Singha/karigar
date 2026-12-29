import { Router } from 'express';
import { create, list, updateStatus } from '../controllers/rfq.controller.js';
import { requireAuth, requireRole } from '../middleware/auth.middleware.js';

const router = Router();

router.get('/', requireAuth, list);
router.post('/', requireAuth, requireRole('trader', 'admin'), create);
router.patch('/:id/status', requireAuth, requireRole('trader', 'artisan', 'admin'), updateStatus);

export default router;
