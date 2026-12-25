import { Router } from 'express';
import * as productController from '../controllers/productController.js';
import { validateQuery } from '../middleware/validate.js';
import { productListSchema } from '../validators/productValidators.js';

const router = Router();

router.get('/', validateQuery(productListSchema), productController.listProducts);
router.get('/:slug', productController.getProduct);

export default router;
