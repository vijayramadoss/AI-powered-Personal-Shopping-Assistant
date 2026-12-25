import { Router } from 'express';
import * as preferenceController from '../controllers/preferenceController.js';
import { requireAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { preferenceSchema } from '../validators/preferenceValidators.js';

const router = Router();
router.use(requireAuth);

router.get('/', preferenceController.getPreferences);
router.put('/', validateBody(preferenceSchema), preferenceController.savePreferences);
router.delete('/', preferenceController.deletePreferences);

export default router;
