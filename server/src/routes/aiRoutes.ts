import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import * as aiController from '../controllers/aiController.js';
import { optionalAuthenticate } from '../middleware/authenticate.js';
import { validate } from '../middleware/validate.js';
import {
  aiAssistantSchema,
  aiCategorizeSchema,
  aiDuplicatesSchema,
} from '../validators/intelligenceValidator.js';

const router = Router();

const aiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
});

router.use(aiLimiter);

router.post('/categorize', validate(aiCategorizeSchema), aiController.categorize);
router.post('/improve-description', validate(aiCategorizeSchema), aiController.improveDescription);
router.post('/find-duplicates', validate(aiDuplicatesSchema), aiController.findDuplicates);
router.post('/assistant', optionalAuthenticate, validate(aiAssistantSchema), aiController.askAssistant);

export default router;
