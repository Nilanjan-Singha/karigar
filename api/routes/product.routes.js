import { Router } from 'express';
import { create, remove, update } from '../controllers/product.controller.js';
import { requireAuth, requireRole } from '../middleware/auth.middleware.js';

const router = Router();

router.post('/', requireAuth, requireRole('artisan', 'trader'), create);
router.patch('/:id', requireAuth, requireRole('artisan', 'trader'), update);
router.delete('/:id', requireAuth, requireRole('artisan', 'trader'), remove);

export default router;
