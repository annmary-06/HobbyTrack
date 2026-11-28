import { Router } from 'express';
import { getDashboardData, getStatisticsData } from '../controllers/dashboardController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect);
router.get('/dashboard', getDashboardData);
router.get('/statistics', getStatisticsData);

export default router;
