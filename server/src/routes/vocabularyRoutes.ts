import { Router } from 'express';
import { getVocabulary, masterVocabularyWord } from '../controllers/vocabularyController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', requireAuth, getVocabulary);
router.post('/:id/master', requireAuth, masterVocabularyWord);

export default router;
