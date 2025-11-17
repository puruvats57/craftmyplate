import { Router } from 'express';
import { AnalyticsController } from '../controllers/AnalyticsController';

const router = Router();

router.get('/', AnalyticsController.getRoomAnalytics);

export default router;
