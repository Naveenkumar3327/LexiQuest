import crypto from 'crypto';
import type { Response, NextFunction } from 'express';
import { SpeakingPracticeLog } from '../models/SpeakingPracticeLog.js';
import { User } from '../models/User.js';
import type { AuthenticatedRequest } from '../middleware/authMiddleware.js';
import { speakingCompareSchema } from '../validators/schemas.js';
import { compareSpokenSentence } from '../services/speakingService.js';
import {
  advanceDailyChallenges,
  awardRewardOnce,
  evaluateAchievements,
  updateUserStreak,
} from '../services/gamificationService.js';
import { sanitizeUser } from '../utils/sanitizeUser.js';

const SPEAKING_PROMPTS = [
  {
    id: 'sp-1',
    level: 'Beginner',
    category: 'Animals',
    text: 'The elephant sprays cool water with its trunk.',
    hint: 'Speak clearly and emphasize "elephant" and "trunk".',
  },
  {
    id: 'sp-2',
    level: 'Beginner',
    category: 'Fruits',
    text: 'Fresh strawberries taste delicious with yogurt.',
    hint: 'Watch the "-ies" ending in strawberries.',
  },
  {
    id: 'sp-3',
    level: 'Beginner',
    category: 'Daily activities',
    text: 'Eating a healthy breakfast gives you energy for class.',
    hint: 'Read at a relaxed, steady pace.',
  },
  {
    id: 'sp-4',
    level: 'Intermediate',
    category: 'Nature',
    text: 'They swam in the calm turquoise lagoon.',
    hint: 'Turquoise sounds like "tur-kwoyz".',
  },
  {
    id: 'sp-5',
    level: 'Intermediate',
    category: 'Emotions',
    text: 'A determined learner practices a little bit every day.',
    hint: 'Stress the second syllable in "de-TER-mined".',
  },
  {
    id: 'sp-6',
    level: 'Intermediate',
    category: 'Transportation',
    text: 'We took a morning ferry across the calm bay.',
    hint: 'Keep clear separation between "calm" and "bay".',
  },
  {
    id: 'sp-7',
    level: 'Advanced',
    category: 'Nature',
    text: 'Green leaves perform photosynthesis during daylight hours.',
    hint: 'Break down "pho-to-SYN-the-sis" smoothly.',
  },
  {
    id: 'sp-8',
    level: 'Advanced',
    category: 'Emotions',
    text: 'Resilient learners treat mistakes as helpful stepping stones.',
    hint: 'Pronounce "re-ZIL-yent" clearly.',
  },
];

export async function getSpeakingPrompts(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const history = req.auth?.userId
      ? await SpeakingPracticeLog.find({ userId: req.auth.userId })
          .sort({ createdAt: -1 })
          .limit(10)
          .lean()
      : [];

    res.json({
      success: true,
      prompts: SPEAKING_PROMPTS,
      recentHistory: history,
    });
  } catch (error) {
    next(error);
  }
}

export async function compareSpeaking(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = speakingCompareSchema.parse(req.body);
    const user = await User.findById(req.auth?.userId);
    if (!user) {
      res.status(404).json({ success: false, message: 'User not found.' });
      return;
    }

    const result = compareSpokenSentence(data.targetText, data.spokenText);
    const promptKey = crypto
      .createHash('sha1')
      .update(data.targetText.trim().toLowerCase())
      .digest('hex')
      .slice(0, 16);

    let reward = { awarded: false, xp: 0, coins: 0 };
    let completedChallenges: Array<{
      key: string;
      title: string;
      xpReward: number;
      coinReward: number;
    }> = [];

    if (result.similarityScore >= 60) {
      reward = await awardRewardOnce(user, 'speaking', `speak:${promptKey}`, 20, 10);
      if (reward.awarded) {
        user.stats.speakingCompleted += 1;
        completedChallenges = await advanceDailyChallenges(user, 'speaking', 1);
      }
      updateUserStreak(user);
    }

    const unlockedAchievements = await evaluateAchievements(user);
    await user.save();

    await SpeakingPracticeLog.create({
      userId: user._id,
      targetText: result.targetText,
      spokenText: result.spokenText,
      similarityScore: result.similarityScore,
      matchedWords: result.matchedWords,
      missedWords: result.missedWords,
      xpAwarded: reward.xp,
      coinsAwarded: reward.coins,
    });

    res.json({
      success: true,
      result,
      reward,
      unlockedAchievements,
      completedChallenges,
      user: sanitizeUser(user),
    });
  } catch (error) {
    next(error);
  }
}
