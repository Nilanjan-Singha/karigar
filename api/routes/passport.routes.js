import { Router } from 'express';
import { verify } from '../controllers/passport.controller.js';

const router = Router();

router.get('/:code', verify);

export default router;
