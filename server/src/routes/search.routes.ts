import { Router } from 'express';
import searchController from '../controllers/search.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

// Global search
router.get('/', searchController.search);

// Recent activity
router.get('/activity', searchController.getRecentActivity);

// Statistics
router.get('/statistics', searchController.getStatistics);

export default router;
