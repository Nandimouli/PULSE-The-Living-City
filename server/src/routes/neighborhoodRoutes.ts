import { Router } from 'express';
import {
  getNeighborhoodById,
  getNeighborhoodReports,
  getNeighborhoods,
} from '../controllers/neighborhoodController.js';
import { validate } from '../middleware/validate.js';
import { reportIdParamSchema } from '../validators/reportValidator.js';

const router = Router();

router.get('/', getNeighborhoods);
router.get('/:id', validate(reportIdParamSchema), getNeighborhoodById);
router.get('/:id/reports', validate(reportIdParamSchema), getNeighborhoodReports);

export default router;
