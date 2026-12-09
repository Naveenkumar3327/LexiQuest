import { Router } from 'express';
import {
  completeLesson,
  getAdaptiveRecommendations,
  getLessonBySlug,
  getLessons,
  getLevels,
} from '../controllers/learningController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/levels', requireAuth, getLevels);
router.get('/lessons', requireAuth, getLessons);
router.get('/lessons/:slug', requireAuth, getLessonBySlug);
router.post('/lessons/:id/complete', requireAuth, completeLesson);
router.get('/adaptive', requireAuth, getAdaptiveRecommendations);

export default router;
