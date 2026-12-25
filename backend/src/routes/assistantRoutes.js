import { Router } from 'express';
import * as assistantController from '../controllers/assistantController.js';
import { requireAuth } from '../middleware/auth.js';
import { assistantLimiter } from '../middleware/rateLimit.js';
import { validateBody } from '../middleware/validate.js';
import { askSchema, compareSchema, messageSchema } from '../validators/assistantValidators.js';

const router = Router();
router.use(requireAuth);

router.get('/', assistantController.getMessages);
router.post(
  '/messages',
  assistantLimiter,
  validateBody(messageSchema),
  assistantController.sendMessage
);
router.post('/compare', assistantLimiter, validateBody(compareSchema), assistantController.compare);
router.post('/ask', assistantLimiter, validateBody(askSchema), assistantController.ask);
router.post('/actions/:actionId/confirm', assistantController.confirmAction);
router.post('/actions/:actionId/cancel', assistantController.cancelAction);
router.delete('/', assistantController.clearConversation);

export default router;
