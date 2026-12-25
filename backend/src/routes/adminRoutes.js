import { Router } from 'express';
import * as adminController from '../controllers/adminController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();

// Applies to every admin route below, including the ones later features add.
router.use(requireAuth, requireRole('admin'));

router.get('/summary', adminController.getSummary);

export default router;
