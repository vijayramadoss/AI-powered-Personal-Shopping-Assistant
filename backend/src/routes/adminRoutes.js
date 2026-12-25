import { Router } from 'express';
import * as admin from '../controllers/adminController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { validateBody, validateQuery } from '../middleware/validate.js';
import * as schemas from '../validators/adminValidators.js';

const router = Router();

// Applies to every admin route below: logged in, and an admin.
router.use(requireAuth, requireRole('admin'));

router.get('/summary', admin.getSummary);

router.get('/product-options', admin.getFormOptions);
router.get('/products', validateQuery(schemas.adminProductQuerySchema), admin.listProducts);
router.post('/products', validateBody(schemas.productSchema), admin.createProduct);
router.get('/products/:id', admin.getProduct);
router.put('/products/:id', validateBody(schemas.productUpdateSchema), admin.updateProduct);
router.patch('/products/:id/stock', validateBody(schemas.stockSchema), admin.setStock);
router.delete('/products/:id', admin.deleteProduct);

router.get('/categories', admin.listCategories);
router.post('/categories', validateBody(schemas.categorySchema), admin.createCategory);
router.put('/categories/:id', validateBody(schemas.categorySchema), admin.updateCategory);
router.delete('/categories/:id', admin.deleteCategory);

router.get('/orders', validateQuery(schemas.adminOrderQuerySchema), admin.listOrders);
router.patch('/orders/:id', validateBody(schemas.orderStatusSchema), admin.changeOrderStatus);

export default router;
