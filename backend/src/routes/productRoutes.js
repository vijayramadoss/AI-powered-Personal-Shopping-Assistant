import { Router } from 'express';
import * as productController from '../controllers/productController.js';
import { validateQuery } from '../middleware/validate.js';
import { compareQuerySchema, productListSchema } from '../validators/productValidators.js';

const router = Router();

router.get('/', validateQuery(productListSchema), productController.listProducts);
// Before "/:slug", or "compare" would be read as a product name.
router.get('/compare', validateQuery(compareQuerySchema), productController.compareProducts);
router.get('/:slug', productController.getProduct);

export default router;
