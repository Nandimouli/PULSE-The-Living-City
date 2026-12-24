import { Router } from 'express';
import * as intelligenceController from '../controllers/intelligenceController.js';

const router = Router();

router.get('/overview', intelligenceController.getOverview);
router.get('/health-index', intelligenceController.getHealthIndex);
router.get('/weather', intelligenceController.getWeather);
router.get('/air-quality', intelligenceController.getAirQuality);
router.get('/insights', intelligenceController.getInsights);
router.get('/trends', intelligenceController.getTrends);
router.get('/neighborhoods', intelligenceController.getNeighborhoods);
router.get('/radar', intelligenceController.getRadar);

export default router;
