import { Router } from 'express';
import * as orderController from '../controllers/orderController.js';
import { requireAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { placeOrderSchema } from '../validators/orderValidators.js';

const router = Router();
router.use(requireAuth);

router.post('/', validateBody(placeOrderSchema), orderController.placeOrder);
router.get('/', orderController.listOrders);
router.get('/:id', orderController.getOrder);

export default router;
