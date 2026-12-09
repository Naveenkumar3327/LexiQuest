import type { Response, NextFunction } from 'express';
import { TreasureStage } from '../models/TreasureStage.js';
import { User } from '../models/User.js';
import type { AuthenticatedRequest } from '../middleware/authMiddleware.js';
import { treasureSubmitSchema } from '../validators/schemas.js';
import {
  advanceDailyChallenges,
  awardRewardOnce,
  evaluateAchievements,
  updateUserStreak,
} from '../services/gamificationService.js';
import { sanitizeUser } from '../utils/sanitizeUser.js';

export async function getTreasureStages(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const [stages, user] = await Promise.all([
      TreasureStage.find().sort({ stageNumber: 1 }).lean(),
      req.auth?.userId ? User.findById(req.auth.userId).lean() : Promise.resolve(null),
    ]);

    const currentStageNumber = user?.treasureHuntProgress?.currentStageNumber ?? 1;
    const completedSet = new Set(
      (user?.treasureHuntProgress?.completedStages || []).map((s) => s.stageNumber)
    );

    const enriched = stages.map((stage) => ({
      ...stage,
      unlocked: stage.stageNumber <= currentStageNumber || completedSet.has(stage.stageNumber),
      completed: completedSet.has(stage.stageNumber),
    }));

    res.json({
      success: true,
      currentStageNumber,
      completedCount: completedSet.size,
      stages: enriched,
    });
  } catch (error) {
    next(error);
  }
}

export async function submitTreasureStage(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = treasureSubmitSchema.parse(req.body);
    const stageNumber = Number(req.params.stageNumber);
    if (!Number.isInteger(stageNumber) || stageNumber < 1) {
      res.status(400).json({ success: false, message: 'Invalid stage number.' });
      return;
    }

    const [user, stage] = await Promise.all([
      User.findById(req.auth?.userId),
      TreasureStage.findOne({ stageNumber }),
    ]);

    if (!user) {
      res.status(404).json({ success: false, message: 'User not found.' });
      return;
    }
    if (!stage) {
      res.status(404).json({ success: false, message: 'Treasure stage not found.' });
      return;
    }

    const alreadyCompleted = user.treasureHuntProgress.completedStages.some(
      (s) => s.stageNumber === stage.stageNumber
    );

    if (
      stage.stageNumber > user.treasureHuntProgress.currentStageNumber &&
      !alreadyCompleted
    ) {
      res.status(403).json({
        success: false,
        message: `Stage ${stage.stageNumber} is locked. Complete stage ${user.treasureHuntProgress.currentStageNumber} first.`,
      });
      return;
    }

    const isCorrect =
      data.answer.trim().toLowerCase() === stage.correctAnswer.trim().toLowerCase();

    if (!isCorrect) {
      res.json({
        success: true,
        correct: false,
        message: 'Not quite! Check the clue and hint, then try again.',
        hint: stage.hint,
        reward: { awarded: false, xp: 0, coins: 0 },
      });
      return;
    }

    if (!alreadyCompleted) {
      user.treasureHuntProgress.completedStages.push({
        stageNumber: stage.stageNumber,
        stageId: stage._id,
        stars: 3,
        completedAt: new Date(),
        rewardClaimed: true,
      });
      if (user.treasureHuntProgress.currentStageNumber <= stage.stageNumber) {
        user.treasureHuntProgress.currentStageNumber = stage.stageNumber + 1;
      }
    }

    const reward = await awardRewardOnce(
      user,
      'treasure',
      `treasure:${String(stage._id)}`,
      stage.xpReward,
      stage.coinReward
    );

    updateUserStreak(user);
    const completedChallenges = !alreadyCompleted
      ? await advanceDailyChallenges(user, 'treasure', 1)
      : [];
    const unlockedAchievements = await evaluateAchievements(user);

    await user.save();

    res.json({
      success: true,
      correct: true,
      treasureItemName: stage.treasureItemName,
      message: reward.awarded
        ? `Stage ${stage.stageNumber} unlocked! Found ${stage.treasureItemName} (+${reward.xp} XP, +${reward.coins} Coins).`
        : `Stage ${stage.stageNumber} solved again! Reward was already claimed.`,
      reward,
      unlockedAchievements,
      completedChallenges,
      user: sanitizeUser(user),
    });
  } catch (error) {
    next(error);
  }
}
