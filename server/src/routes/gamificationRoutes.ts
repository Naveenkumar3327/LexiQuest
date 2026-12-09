import { Router } from 'express';
import {
  getAchievements,
  getDailyChallenges,
  getDashboardSummary,
  getLeaderboard,
} from '../controllers/gamificationController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/dashboard', requireAuth, getDashboardSummary);
router.get('/achievements', requireAuth, getAchievements);
router.get('/daily-challenges', requireAuth, getDailyChallenges);
router.get('/leaderboard', requireAuth, getLeaderboard);

export default router;
