import { Router } from 'express';
import * as storeController from '../controllers/storeController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.get('/home', storeController.getHome);
router.get('/policies', storeController.getPolicies);
router.get('/recommended', requireAuth, storeController.getRecommended);

export default router;
