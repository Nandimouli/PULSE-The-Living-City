import { Router } from 'express';
import { getImpactPassport, getProfile, updateProfile } from '../controllers/profileController.js';
import { authenticate } from '../middleware/authenticate.js';
import { validate } from '../middleware/validate.js';
import { updateProfileSchema } from '../validators/profileValidator.js';

const router = Router();

router.get('/', authenticate, getProfile);
router.patch('/', authenticate, validate(updateProfileSchema), updateProfile);
router.get('/passport', authenticate, getImpactPassport);

export default router;
