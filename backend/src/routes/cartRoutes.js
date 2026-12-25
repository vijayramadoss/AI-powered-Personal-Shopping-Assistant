import { Router } from 'express';
import * as cartController from '../controllers/cartController.js';
import { requireAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { addItemSchema, updateItemSchema } from '../validators/cartValidators.js';

const router = Router();
router.use(requireAuth);

router.get('/', cartController.getCart);
router.post('/items', validateBody(addItemSchema), cartController.addItem);
router.patch('/items/:productId', validateBody(updateItemSchema), cartController.updateItem);
router.delete('/items/:productId', cartController.removeItem);

export default router;
