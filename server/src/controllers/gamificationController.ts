import type { Response, NextFunction } from 'express';
import { User } from '../models/User.js';
import { Achievement } from '../models/Achievement.js';
import { DailyChallenge } from '../models/DailyChallenge.js';
import { Level } from '../models/Level.js';
import { QuizAttempt } from '../models/QuizAttempt.js';
import { Lesson } from '../models/Lesson.js';
import { Quiz } from '../models/Quiz.js';
import { Vocabulary } from '../models/Vocabulary.js';
import { TreasureStage } from '../models/TreasureStage.js';
import type { AuthenticatedRequest } from '../middleware/authMiddleware.js';
import { getAdaptiveSummary } from '../services/adaptiveService.js';
import { getTodayKey } from '../services/gamificationService.js';
import { sanitizeUser } from '../utils/sanitizeUser.js';

export async function getDashboardSummary(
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

    const today = getTodayKey();
    const [
      levels,
      challenges,
      totalAchievements,
      recentAttempts,
      totalVocab,
      totalLessons,
      totalQuizzes,
      totalTreasureStages,
      higherXpCount,
    ] = await Promise.all([
      Level.find().sort({ order: 1 }).lean(),
      DailyChallenge.find({ isActive: true }).lean(),
      Achievement.countDocuments(),
      QuizAttempt.find({ userId: user._id })
        .sort({ createdAt: -1 })
        .limit(6)
        .populate('quizId', 'title topic level')
        .lean(),
      Vocabulary.countDocuments(),
      Lesson.countDocuments(),
      Quiz.countDocuments(),
      TreasureStage.countDocuments(),
      User.countDocuments({ role: 'student', xp: { $gt: user.xp } }),
    ]);

    const dailyChallenges = challenges.map((ch) => {
      const progressEntry = user.dailyChallengeProgress.find(
        (p) => p.date === today && String(p.challengeId) === String(ch._id)
      );
      return {
        ...ch,
        progress: progressEntry?.progress ?? 0,
        completed: progressEntry?.completed ?? false,
        rewardClaimed: progressEntry?.rewardClaimed ?? false,
      };
    });

    const adaptive = getAdaptiveSummary(user);

    res.json({
      success: true,
      user: sanitizeUser(user),
      rank: higherXpCount + 1,
      adaptive,
      levels,
      dailyChallenges,
      recentAttempts,
      counts: {
        totalVocab,
        totalLessons,
        totalQuizzes,
        totalTreasureStages,
        totalAchievements,
        unlockedAchievements: user.unlockedAchievements.length,
        completedLessons: user.completedLessons.length,
        completedQuizzes: user.completedQuizzes.length,
        wordsMastered: user.stats.wordsMastered,
        treasureStagesCompleted: user.treasureHuntProgress.completedStages.length,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function getAchievements(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const [achievements, user] = await Promise.all([
      Achievement.find().sort({ threshold: 1 }).lean(),
      req.auth?.userId ? User.findById(req.auth.userId).lean() : Promise.resolve(null),
    ]);

    const unlockedMap = new Map(
      (user?.unlockedAchievements || []).map((a) => [a.key, a.unlockedAt])
    );

    const enriched = achievements.map((ach) => ({
      ...ach,
      unlocked: unlockedMap.has(ach.key),
      unlockedAt: unlockedMap.get(ach.key) ?? null,
    }));

    res.json({ success: true, achievements: enriched });
  } catch (error) {
    next(error);
  }
}

export async function getDailyChallenges(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const today = getTodayKey();
    const [challenges, user] = await Promise.all([
      DailyChallenge.find({ isActive: true }).lean(),
      req.auth?.userId ? User.findById(req.auth.userId).lean() : Promise.resolve(null),
    ]);

    const enriched = challenges.map((ch) => {
      const entry = (user?.dailyChallengeProgress || []).find(
        (p) => p.date === today && String(p.challengeId) === String(ch._id)
      );
      return {
        ...ch,
        date: today,
        progress: entry?.progress ?? 0,
        completed: entry?.completed ?? false,
        rewardClaimed: entry?.rewardClaimed ?? false,
      };
    });

    res.json({ success: true, date: today, challenges: enriched });
  } catch (error) {
    next(error);
  }
}

export async function getLeaderboard(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const leaders = await User.find({ role: 'student' })
      .sort({ xp: -1, 'streak.longest': -1 })
      .limit(25)
      .select('name avatar level xp coins streak stats unlockedAchievements')
      .lean();

    const formatted = leaders.map((u, idx) => ({
      rank: idx + 1,
      _id: u._id,
      name: u.name,
      avatar: u.avatar,
      level: u.level,
      xp: u.xp,
      coins: u.coins,
      streak: u.streak?.current ?? 0,
      wordsMastered: u.stats?.wordsMastered ?? 0,
      achievementsCount: u.unlockedAchievements?.length ?? 0,
      isCurrentUser: req.auth?.userId ? String(u._id) === req.auth.userId : false,
    }));

    res.json({ success: true, leaderboard: formatted });
  } catch (error) {
    next(error);
  }
}
