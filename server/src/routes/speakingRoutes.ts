import { Router } from 'express';
import { compareSpeaking, getSpeakingPrompts } from '../controllers/speakingController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/prompts', requireAuth, getSpeakingPrompts);
router.post('/compare', requireAuth, compareSpeaking);

export default router;
