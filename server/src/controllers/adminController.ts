import type { Response, NextFunction } from 'express';
import { User } from '../models/User.js';
import { Vocabulary } from '../models/Vocabulary.js';
import { Quiz } from '../models/Quiz.js';
import { QuizAttempt } from '../models/QuizAttempt.js';
import { TreasureStage } from '../models/TreasureStage.js';
import { Lesson } from '../models/Lesson.js';
import { SpeakingPracticeLog } from '../models/SpeakingPracticeLog.js';
import {
  quizCreateSchema,
  quizUpdateSchema,
  treasureStageCreateSchema,
  treasureStageUpdateSchema,
  vocabularyCreateSchema,
  vocabularyUpdateSchema,
} from '../validators/schemas.js';

export async function getAnalyticsOverview(
  _req: unknown,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const [
      totalStudents,
      activeStreakStudents,
      totalVocabulary,
      totalQuizzes,
      totalLessons,
      totalTreasureStages,
      totalSpeakingLogs,
      attempts,
      studentsByLevel,
      vocabByCategory,
    ] = await Promise.all([
      User.countDocuments({ role: 'student' }),
      User.countDocuments({ role: 'student', 'streak.current': { $gte: 1 } }),
      Vocabulary.countDocuments(),
      Quiz.countDocuments(),
      Lesson.countDocuments(),
      TreasureStage.countDocuments(),
      SpeakingPracticeLog.countDocuments(),
      QuizAttempt.find().sort({ createdAt: -1 }).limit(100).lean(),
      User.aggregate([
        { $match: { role: 'student' } },
        { $group: { _id: '$level', count: { $sum: 1 }, avgXp: { $avg: '$xp' } } },
      ]),
      Vocabulary.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
    ]);

    const totalAttempts = attempts.length;
    const avgScore =
      totalAttempts > 0
        ? Math.round(attempts.reduce((sum, a) => sum + a.score, 0) / totalAttempts)
        : 0;

    const topicScoreMap = new Map<string, { total: number; count: number }>();
    for (const att of attempts) {
      const curr = topicScoreMap.get(att.topic) || { total: 0, count: 0 };
      curr.total += att.score;
      curr.count += 1;
      topicScoreMap.set(att.topic, curr);
    }

    const topicAnalytics = Array.from(topicScoreMap.entries()).map(([topic, data]) => ({
      topic,
      attempts: data.count,
      averageScore: Math.round(data.total / data.count),
    }));

    res.json({
      success: true,
      overview: {
        totalStudents,
        activeStreakStudents,
        totalVocabulary,
        totalQuizzes,
        totalLessons,
        totalTreasureStages,
        totalSpeakingLogs,
        totalQuizAttempts: totalAttempts,
        averageQuizScore: avgScore,
      },
      studentsByLevel: studentsByLevel.map((row) => ({
        level: row._id,
        count: row.count,
        avgXp: Math.round(row.avgXp || 0),
      })),
      vocabByCategory: vocabByCategory.map((row) => ({
        category: row._id,
        count: row.count,
      })),
      topicAnalytics,
    });
  } catch (error) {
    next(error);
  }
}

export async function getAdminStudents(
  _req: unknown,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const students = await User.find({ role: 'student' })
      .sort({ xp: -1 })
      .select('name email level adaptiveDifficulty xp coins streak stats createdAt')
      .lean();
    res.json({ success: true, students });
  } catch (error) {
    next(error);
  }
}

// Vocabulary CRUD
export async function createVocabulary(
  req: { body: unknown },
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = vocabularyCreateSchema.parse(req.body);
    const slug = `${data.word.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString(36).slice(-4)}`;
    const vocab = await Vocabulary.create({ ...data, slug });
    res.status(201).json({ success: true, vocabulary: vocab });
  } catch (error) {
    next(error);
  }
}

export async function updateVocabulary(
  req: { params: { id: string }; body: unknown },
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = vocabularyUpdateSchema.parse(req.body);
    const vocab = await Vocabulary.findByIdAndUpdate(req.params.id, data, {
      new: true,
      runValidators: true,
    });
    if (!vocab) {
      res.status(404).json({ success: false, message: 'Vocabulary word not found.' });
      return;
    }
    res.json({ success: true, vocabulary: vocab });
  } catch (error) {
    next(error);
  }
}

export async function deleteVocabulary(
  req: { params: { id: string } },
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const vocab = await Vocabulary.findByIdAndDelete(req.params.id);
    if (!vocab) {
      res.status(404).json({ success: false, message: 'Vocabulary word not found.' });
      return;
    }
    res.json({ success: true, message: 'Vocabulary word deleted.' });
  } catch (error) {
    next(error);
  }
}

// Quiz CRUD
export async function createQuiz(
  req: { body: unknown },
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = quizCreateSchema.parse(req.body);
    const slug = `${data.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString(36).slice(-4)}`;
    const quiz = await Quiz.create({ ...data, slug });
    res.status(201).json({ success: true, quiz });
  } catch (error) {
    next(error);
  }
}

export async function updateQuiz(
  req: { params: { id: string }; body: unknown },
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = quizUpdateSchema.parse(req.body);
    const quiz = await Quiz.findByIdAndUpdate(req.params.id, data, {
      new: true,
      runValidators: true,
    });
    if (!quiz) {
      res.status(404).json({ success: false, message: 'Quiz not found.' });
      return;
    }
    res.json({ success: true, quiz });
  } catch (error) {
    next(error);
  }
}

export async function deleteQuiz(
  req: { params: { id: string } },
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const quiz = await Quiz.findByIdAndDelete(req.params.id);
    if (!quiz) {
      res.status(404).json({ success: false, message: 'Quiz not found.' });
      return;
    }
    res.json({ success: true, message: 'Quiz deleted.' });
  } catch (error) {
    next(error);
  }
}

// Treasure Stage CRUD
export async function createTreasureStage(
  req: { body: unknown },
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = treasureStageCreateSchema.parse(req.body);
    const stage = await TreasureStage.create(data);
    res.status(201).json({ success: true, stage });
  } catch (error) {
    next(error);
  }
}

export async function updateTreasureStage(
  req: { params: { id: string }; body: unknown },
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = treasureStageUpdateSchema.parse(req.body);
    const stage = await TreasureStage.findByIdAndUpdate(req.params.id, data, {
      new: true,
      runValidators: true,
    });
    if (!stage) {
      res.status(404).json({ success: false, message: 'Treasure stage not found.' });
      return;
    }
    res.json({ success: true, stage });
  } catch (error) {
    next(error);
  }
}

export async function deleteTreasureStage(
  req: { params: { id: string } },
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const stage = await TreasureStage.findByIdAndDelete(req.params.id);
    if (!stage) {
      res.status(404).json({ success: false, message: 'Treasure stage not found.' });
      return;
    }
    res.json({ success: true, message: 'Treasure stage deleted.' });
  } catch (error) {
    next(error);
  }
}
