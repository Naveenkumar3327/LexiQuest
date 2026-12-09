import type { Response, NextFunction } from 'express';
import { Quiz } from '../models/Quiz.js';
import { QuizAttempt } from '../models/QuizAttempt.js';
import { User } from '../models/User.js';
import type { AuthenticatedRequest } from '../middleware/authMiddleware.js';
import { submitQuizSchema } from '../validators/schemas.js';
import {
  evaluateAdaptiveDifficulty,
  updateTopicStats,
} from '../services/adaptiveService.js';
import {
  advanceDailyChallenges,
  awardRewardOnce,
  evaluateAchievements,
  updateUserStreak,
} from '../services/gamificationService.js';
import { sanitizeUser } from '../utils/sanitizeUser.js';

export async function getQuizzes(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const filter: Record<string, unknown> = {};
    if (req.query.level && typeof req.query.level === 'string' && req.query.level !== 'All') {
      filter.level = req.query.level;
    }
    if (
      req.query.difficulty &&
      typeof req.query.difficulty === 'string' &&
      req.query.difficulty !== 'All'
    ) {
      filter.difficulty = req.query.difficulty;
    }

    const [quizzes, user] = await Promise.all([
      Quiz.find(filter).sort({ level: 1, title: 1 }).lean(),
      req.auth?.userId ? User.findById(req.auth.userId).lean() : Promise.resolve(null),
    ]);

    const completedMap = new Map(
      (user?.completedQuizzes || []).map((q) => [String(q.quizId), q])
    );

    const enriched = quizzes.map((q) => {
      const record = completedMap.get(String(q._id));
      return {
        ...q,
        bestScore: record?.bestScore ?? null,
        attempts: record?.attempts ?? 0,
        rewardClaimed: record?.rewardClaimed ?? false,
      };
    });

    res.json({ success: true, quizzes: enriched });
  } catch (error) {
    next(error);
  }
}

export async function getQuizById(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const quiz = await Quiz.findById(req.params.id).lean();
    if (!quiz) {
      res.status(404).json({ success: false, message: 'Quiz not found.' });
      return;
    }
    res.json({ success: true, quiz });
  } catch (error) {
    next(error);
  }
}

export async function submitQuiz(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = submitQuizSchema.parse(req.body);
    const [user, quiz] = await Promise.all([
      User.findById(req.auth?.userId),
      Quiz.findById(req.params.id),
    ]);

    if (!user) {
      res.status(404).json({ success: false, message: 'User not found.' });
      return;
    }
    if (!quiz) {
      res.status(404).json({ success: false, message: 'Quiz not found.' });
      return;
    }

    const answerMap = new Map(
      data.answers.map((a) => [a.questionIndex, a.selectedAnswer.trim()])
    );

    let correctCount = 0;
    const evaluatedAnswers = quiz.questions.map((q, index) => {
      const selected = answerMap.get(index) ?? '';
      const isCorrect = selected.toLowerCase() === q.correctAnswer.trim().toLowerCase();
      if (isCorrect) correctCount += 1;
      return {
        questionIndex: index,
        questionText: q.questionText,
        selectedAnswer: selected,
        correctAnswer: q.correctAnswer,
        explanation: q.explanation,
        isCorrect,
      };
    });

    const totalQuestions = quiz.questions.length;
    const incorrectCount = totalQuestions - correctCount;
    const score = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

    const adaptiveDecision = evaluateAdaptiveDifficulty(user.adaptiveDifficulty, score);
    user.adaptiveDifficulty = adaptiveDecision.nextDifficulty;

    user.stats.totalCorrect += correctCount;
    user.stats.totalIncorrect += incorrectCount;
    user.stats.totalTimeSeconds += data.timeTakenSeconds;
    user.topicPerformance = updateTopicStats(
      user.topicPerformance,
      quiz.topic,
      correctCount,
      incorrectCount
    );

    let quizProgress = user.completedQuizzes.find(
      (q) => String(q.quizId) === String(quiz._id)
    );
    const isFirstAttempt = !quizProgress;

    if (!quizProgress) {
      user.completedQuizzes.push({
        quizId: quiz._id,
        bestScore: score,
        attempts: 1,
        lastAttemptAt: new Date(),
        rewardClaimed: false,
      });
      quizProgress = user.completedQuizzes[user.completedQuizzes.length - 1];
      user.stats.quizzesCompleted = user.completedQuizzes.length;
    } else {
      quizProgress.bestScore = Math.max(quizProgress.bestScore, score);
      quizProgress.attempts += 1;
      quizProgress.lastAttemptAt = new Date();
    }

    // Award XP & coins once when passing score (>= 50%) is achieved
    let reward = { awarded: false, xp: 0, coins: 0 };
    if (score >= 50) {
      reward = await awardRewardOnce(
        user,
        'quiz',
        `quiz:${String(quiz._id)}`,
        quiz.xpReward,
        quiz.coinReward
      );
      if (reward.awarded) {
        quizProgress.rewardClaimed = true;
      }
    }

    updateUserStreak(user);
    const completedChallenges = isFirstAttempt || score >= 50
      ? await advanceDailyChallenges(user, 'quiz', 1)
      : [];
    const unlockedAchievements = await evaluateAchievements(user);

    await user.save();

    const attempt = await QuizAttempt.create({
      userId: user._id,
      quizId: quiz._id,
      topic: quiz.topic,
      level: quiz.level,
      difficulty: quiz.difficulty,
      score,
      correctCount,
      incorrectCount,
      totalQuestions,
      timeTakenSeconds: data.timeTakenSeconds,
      xpAwarded: reward.xp,
      coinsAwarded: reward.coins,
      answers: evaluatedAnswers.map((a) => ({
        questionIndex: a.questionIndex,
        selectedAnswer: a.selectedAnswer || '(no answer)',
        isCorrect: a.isCorrect,
      })),
      adaptiveRecommendation: adaptiveDecision,
    });

    res.json({
      success: true,
      attemptId: attempt._id,
      score,
      correctCount,
      incorrectCount,
      totalQuestions,
      passed: score >= 50,
      reward,
      rewardMessage: reward.awarded
        ? `Quiz passed! Earned +${reward.xp} XP and +${reward.coins} Coins.`
        : score < 50
        ? 'Score below 50%. Revise and retry to unlock the XP reward!'
        : 'Quiz completed! Reward for this quiz was already claimed.',
      adaptiveDecision,
      evaluatedAnswers,
      unlockedAchievements,
      completedChallenges,
      user: sanitizeUser(user),
    });
  } catch (error) {
    next(error);
  }
}

export async function getMyQuizAttempts(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const attempts = await QuizAttempt.find({ userId: req.auth?.userId })
      .sort({ createdAt: -1 })
      .limit(20)
      .populate('quizId', 'title topic level difficulty')
      .lean();
    res.json({ success: true, attempts });
  } catch (error) {
    next(error);
  }
}
