import { Router } from 'express';
import * as timeMachineController from '../controllers/timeMachineController.js';
import { authenticate, optionalAuthenticate } from '../middleware/authenticate.js';
import { validate } from '../middleware/validate.js';
import { simulateScenarioSchema } from '../validators/intelligenceValidator.js';
import { reportIdParamSchema } from '../validators/reportValidator.js';

const router = Router();

router.get('/snapshots', timeMachineController.getSnapshots);
router.get('/state', timeMachineController.getDateState);
router.post(
  '/simulate',
  optionalAuthenticate,
  validate(simulateScenarioSchema),
  timeMachineController.simulate
);
router.get('/scenarios', authenticate, timeMachineController.listScenarios);
router.delete(
  '/scenarios/:id',
  authenticate,
  validate(reportIdParamSchema),
  timeMachineController.deleteScenario
);

export default router;
