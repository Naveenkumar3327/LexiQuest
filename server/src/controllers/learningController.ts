import type { Response, NextFunction } from 'express';
import { Level } from '../models/Level.js';
import { Lesson } from '../models/Lesson.js';
import { Quiz } from '../models/Quiz.js';
import { User } from '../models/User.js';
import type { AuthenticatedRequest } from '../middleware/authMiddleware.js';
import { getAdaptiveSummary } from '../services/adaptiveService.js';
import {
  advanceDailyChallenges,
  awardRewardOnce,
  evaluateAchievements,
  updateUserStreak,
} from '../services/gamificationService.js';
import { sanitizeUser } from '../utils/sanitizeUser.js';

export async function getLevels(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const [levels, lessons, quizzes, user] = await Promise.all([
      Level.find().sort({ order: 1 }).lean(),
      Lesson.find({}, '_id level').lean(),
      Quiz.find({}, '_id level').lean(),
      req.auth?.userId ? User.findById(req.auth.userId).lean() : Promise.resolve(null),
    ]);

    const completedLessonIds = new Set(
      (user?.completedLessons || []).map((c) => String(c.lessonId))
    );
    const completedQuizIds = new Set(
      (user?.completedQuizzes || []).map((c) => String(c.quizId))
    );

    const enriched = levels.map((lvl) => {
      const lvlLessons = lessons.filter((l) => l.level === lvl.key);
      const lvlQuizzes = quizzes.filter((q) => q.level === lvl.key);
      const completedLessonsCount = lvlLessons.filter((l) =>
        completedLessonIds.has(String(l._id))
      ).length;
      const completedQuizzesCount = lvlQuizzes.filter((q) =>
        completedQuizIds.has(String(q._id))
      ).length;

      return {
        ...lvl,
        totalLessons: lvlLessons.length,
        completedLessonsCount,
        totalQuizzes: lvlQuizzes.length,
        completedQuizzesCount,
      };
    });

    res.json({ success: true, levels: enriched });
  } catch (error) {
    next(error);
  }
}

export async function getLessons(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const filter: Record<string, unknown> = {};
    if (req.query.level && typeof req.query.level === 'string') {
      filter.level = req.query.level;
    }
    if (req.query.topic && typeof req.query.topic === 'string') {
      filter.topic = req.query.topic;
    }

    const [lessons, user] = await Promise.all([
      Lesson.find(filter).sort({ order: 1 }).populate('vocabularyWords').lean(),
      req.auth?.userId ? User.findById(req.auth.userId).lean() : Promise.resolve(null),
    ]);

    const completedMap = new Map(
      (user?.completedLessons || []).map((l) => [String(l.lessonId), l])
    );

    const enriched = lessons.map((lesson) => ({
      ...lesson,
      completed: completedMap.has(String(lesson._id)),
    }));

    res.json({ success: true, lessons: enriched });
  } catch (error) {
    next(error);
  }
}

export async function getLessonBySlug(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const lesson = await Lesson.findOne({ slug: req.params.slug })
      .populate('vocabularyWords')
      .lean();
    if (!lesson) {
      res.status(404).json({ success: false, message: 'Lesson not found.' });
      return;
    }

    const user = req.auth?.userId ? await User.findById(req.auth.userId).lean() : null;
    const completed = (user?.completedLessons || []).some(
      (c) => String(c.lessonId) === String(lesson._id)
    );

    res.json({ success: true, lesson: { ...lesson, completed } });
  } catch (error) {
    next(error);
  }
}

export async function completeLesson(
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

    const lesson = await Lesson.findById(req.params.id);
    if (!lesson) {
      res.status(404).json({ success: false, message: 'Lesson not found.' });
      return;
    }

    const alreadyCompleted = user.completedLessons.some(
      (c) => String(c.lessonId) === String(lesson._id)
    );

    if (!alreadyCompleted) {
      user.completedLessons.push({
        lessonId: lesson._id,
        score: 100,
        completedAt: new Date(),
      });
    }

    const reward = await awardRewardOnce(
      user,
      'lesson',
      `lesson:${String(lesson._id)}`,
      lesson.xpReward,
      lesson.coinReward
    );

    updateUserStreak(user);
    const completedChallenges = !alreadyCompleted
      ? await advanceDailyChallenges(user, 'lesson', 1)
      : [];
    const unlockedAchievements = await evaluateAchievements(user);

    await user.save();

    res.json({
      success: true,
      message: reward.awarded
        ? `Lesson completed! +${reward.xp} XP and +${reward.coins} Coins.`
        : 'Lesson reviewed! Reward was already claimed previously.',
      reward,
      unlockedAchievements,
      completedChallenges,
      user: sanitizeUser(user),
    });
  } catch (error) {
    next(error);
  }
}

export async function getAdaptiveRecommendations(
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

    const summary = getAdaptiveSummary(user);

    const [recommendedLessons, recommendedQuizzes] = await Promise.all([
      Lesson.find({ difficulty: user.adaptiveDifficulty }).sort({ order: 1 }).limit(4).lean(),
      Quiz.find({ difficulty: user.adaptiveDifficulty }).limit(4).lean(),
    ]);

    res.json({
      success: true,
      adaptive: summary,
      recommendations: {
        lessons: recommendedLessons,
        quizzes: recommendedQuizzes,
      },
    });
  } catch (error) {
    next(error);
  }
}
