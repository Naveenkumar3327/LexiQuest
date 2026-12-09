import { Router } from 'express';
import {
  getMyQuizAttempts,
  getQuizById,
  getQuizzes,
  submitQuiz,
} from '../controllers/quizController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', requireAuth, getQuizzes);
router.get('/attempts/me', requireAuth, getMyQuizAttempts);
router.get('/:id', requireAuth, getQuizById);
router.post('/:id/submit', requireAuth, submitQuiz);

export default router;
