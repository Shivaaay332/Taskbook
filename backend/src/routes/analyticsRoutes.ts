import { Router } from 'express';
import { getDashboardStats } from '../controllers/analyticsController';
import { protect } from '../middlewares/authMiddleware';

const router = Router();

router.use(protect);

router.get('/dashboard', getDashboardStats);

export default router;