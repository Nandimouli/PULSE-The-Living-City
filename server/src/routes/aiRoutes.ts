import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import * as aiController from '../controllers/aiController.js';
import { validate } from '../middleware/validate.js';
import { aiCategorizeSchema, aiDuplicatesSchema } from '../validators/intelligenceValidator.js';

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

export default router;
