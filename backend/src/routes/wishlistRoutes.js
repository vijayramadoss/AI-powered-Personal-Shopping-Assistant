import { Router } from 'express';
import * as wishlistController from '../controllers/wishlistController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

router.get('/', wishlistController.getWishlist);
router.put('/:productId', wishlistController.addProduct);
router.delete('/:productId', wishlistController.removeProduct);

export default router;
