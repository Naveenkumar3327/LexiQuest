import { Router } from 'express';
import { getTreasureStages, submitTreasureStage } from '../controllers/treasureController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', requireAuth, getTreasureStages);
router.post('/:stageNumber/submit', requireAuth, submitTreasureStage);

export default router;
