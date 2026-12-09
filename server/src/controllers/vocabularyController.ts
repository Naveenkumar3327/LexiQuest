import type { Response, NextFunction } from 'express';
import { Vocabulary, VOCAB_CATEGORIES } from '../models/Vocabulary.js';
import { User } from '../models/User.js';
import type { AuthenticatedRequest } from '../middleware/authMiddleware.js';
import {
  advanceDailyChallenges,
  awardRewardOnce,
  evaluateAchievements,
  updateUserStreak,
} from '../services/gamificationService.js';
import { sanitizeUser } from '../utils/sanitizeUser.js';

export async function getVocabulary(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const filter: Record<string, unknown> = {};
    if (req.query.category && typeof req.query.category === 'string' && req.query.category !== 'All') {
      filter.category = req.query.category;
    }
    if (req.query.level && typeof req.query.level === 'string' && req.query.level !== 'All') {
      filter.level = req.query.level;
    }
    if (req.query.search && typeof req.query.search === 'string') {
      const q = req.query.search.trim();
      if (q) {
        filter.$or = [
          { word: { $regex: q, $options: 'i' } },
          { meaning: { $regex: q, $options: 'i' } },
        ];
      }
    }

    const [words, user] = await Promise.all([
      Vocabulary.find(filter).sort({ category: 1, level: 1, word: 1 }).lean(),
      req.auth?.userId ? User.findById(req.auth.userId).lean() : Promise.resolve(null),
    ]);

    const masteredMap = new Map(
      (user?.masteredVocabulary || []).map((m) => [String(m.vocabularyId), m])
    );

    const enriched = words.map((w) => {
      const progress = masteredMap.get(String(w._id));
      return {
        ...w,
        mastered: Boolean(progress?.mastered),
        attempts: progress?.attempts ?? 0,
      };
    });

    res.json({
      success: true,
      categories: VOCAB_CATEGORIES,
      total: enriched.length,
      vocabulary: enriched,
    });
  } catch (error) {
    next(error);
  }
}

export async function masterVocabularyWord(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const user = await User.findById(req.auth?.userId);
    if (!user) {
      res.status(404).json({ success: false, message: 'User not found.' });
      return;
    }

    const word = await Vocabulary.findById(req.params.id);
    if (!word) {
      res.status(404).json({ success: false, message: 'Vocabulary word not found.' });
      return;
    }

    let entry = user.masteredVocabulary.find(
      (m) => String(m.vocabularyId) === String(word._id)
    );
    const wasMasteredBefore = Boolean(entry?.mastered);

    if (!entry) {
      user.masteredVocabulary.push({
        vocabularyId: word._id,
        attempts: 1,
        correctCount: 1,
        lastPracticedAt: new Date(),
        mastered: true,
      });
    } else {
      entry.attempts += 1;
      entry.correctCount += 1;
      entry.lastPracticedAt = new Date();
      entry.mastered = true;
    }

    if (!wasMasteredBefore) {
      user.stats.wordsMastered = user.masteredVocabulary.filter((m) => m.mastered).length;
    }

    const reward = await awardRewardOnce(
      user,
      'vocabulary',
      `vocab:${String(word._id)}`,
      word.xpReward,
      word.coinReward
    );

    updateUserStreak(user);
    const completedChallenges = !wasMasteredBefore
      ? await advanceDailyChallenges(user, 'vocabulary', 1)
      : [];
    const unlockedAchievements = await evaluateAchievements(user);

    await user.save();

    res.json({
      success: true,
      message: reward.awarded
        ? `Mastered "${word.word}"! +${reward.xp} XP and +${reward.coins} Coins.`
        : `Reviewed "${word.word}"! Mastery reward was already claimed.`,
      reward,
      unlockedAchievements,
      completedChallenges,
      user: sanitizeUser(user),
    });
  } catch (error) {
    next(error);
  }
}
