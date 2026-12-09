import { Router } from 'express';
import {
  createQuiz,
  createTreasureStage,
  createVocabulary,
  deleteQuiz,
  deleteTreasureStage,
  deleteVocabulary,
  getAdminStudents,
  getAnalyticsOverview,
  updateQuiz,
  updateTreasureStage,
  updateVocabulary,
} from '../controllers/adminController.js';
import { requireAdmin, requireAuth } from '../middleware/authMiddleware.js';

const router = Router();

router.use(requireAuth, requireAdmin);

router.get('/analytics', getAnalyticsOverview);
router.get('/students', getAdminStudents);

router.post('/vocabulary', createVocabulary);
router.put('/vocabulary/:id', updateVocabulary);
router.delete('/vocabulary/:id', deleteVocabulary);

router.post('/quizzes', createQuiz);
router.put('/quizzes/:id', updateQuiz);
router.delete('/quizzes/:id', deleteQuiz);

router.post('/treasure-stages', createTreasureStage);
router.put('/treasure-stages/:id', updateTreasureStage);
router.delete('/treasure-stages/:id', deleteTreasureStage);

export default router;
