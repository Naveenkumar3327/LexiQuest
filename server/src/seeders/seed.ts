import bcrypt from 'bcrypt';
import mongoose from 'mongoose';
import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { Level } from '../models/Level.js';
import { Vocabulary } from '../models/Vocabulary.js';
import { Lesson } from '../models/Lesson.js';
import { Quiz } from '../models/Quiz.js';
import { TreasureStage } from '../models/TreasureStage.js';
import { Achievement } from '../models/Achievement.js';
import { DailyChallenge } from '../models/DailyChallenge.js';
import { User } from '../models/User.js';
import { vocabularySeedData } from './data/vocabularyData.js';
import {
  achievementsSeedData,
  dailyChallengesSeedData,
  lessonsSeedData,
  levelsSeedData,
  quizzesSeedData,
  treasureStagesSeedData,
} from './data/levelsAndContentData.js';
import { seedAdminAccount } from './seedAdmin.js';

export async function seedAllData(): Promise<{
  levels: number;
  vocabulary: number;
  lessons: number;
  quizzes: number;
  treasureStages: number;
  achievements: number;
  dailyChallenges: number;
}> {
  // 1. Levels (idempotent upsert by key)
  await Level.bulkWrite(
    levelsSeedData.map((lvl) => ({
      updateOne: {
        filter: { key: lvl.key },
        update: { $set: lvl },
        upsert: true,
      },
    }))
  );

  // 2. Vocabulary (108 words, idempotent upsert by slug)
  await Vocabulary.bulkWrite(
    vocabularySeedData.map((item) => ({
      updateOne: {
        filter: { slug: item.slug },
        update: { $set: item },
        upsert: true,
      },
    }))
  );

  const vocabDocs = await Vocabulary.find({}, '_id slug').lean();
  const vocabIdBySlug = new Map<string, mongoose.Types.ObjectId>(
    vocabDocs.map((v) => [v.slug, v._id as mongoose.Types.ObjectId])
  );

  // 3. Lessons (18 lessons, idempotent upsert by slug)
  await Lesson.bulkWrite(
    lessonsSeedData.map((lesson) => {
      const vocabularyWords = lesson.vocabSlugs
        .map((s) => vocabIdBySlug.get(s))
        .filter((id): id is mongoose.Types.ObjectId => Boolean(id));
      return {
        updateOne: {
          filter: { slug: lesson.slug },
          update: {
            $set: {
              slug: lesson.slug,
              title: lesson.title,
              description: lesson.description,
              level: lesson.level,
              topic: lesson.topic,
              order: lesson.order,
              difficulty: lesson.difficulty,
              estimatedMinutes: lesson.estimatedMinutes,
              xpReward: lesson.xpReward,
              coinReward: lesson.coinReward,
              sections: lesson.sections,
              vocabularyWords,
              speakingPrompts: lesson.speakingPrompts,
            },
          },
          upsert: true,
        },
      };
    })
  );

  // 4. Quizzes (21 quizzes, idempotent upsert by slug)
  await Quiz.bulkWrite(
    quizzesSeedData.map((quiz) => ({
      updateOne: {
        filter: { slug: quiz.slug },
        update: { $set: quiz },
        upsert: true,
      },
    }))
  );

  // 5. Treasure Hunt Stages (10 stages, idempotent upsert by stageNumber)
  await TreasureStage.bulkWrite(
    treasureStagesSeedData.map((stage) => ({
      updateOne: {
        filter: { stageNumber: stage.stageNumber },
        update: { $set: stage },
        upsert: true,
      },
    }))
  );

  // 6. Achievements (12 achievements, idempotent upsert by key)
  await Achievement.bulkWrite(
    achievementsSeedData.map((ach) => ({
      updateOne: {
        filter: { key: ach.key },
        update: { $set: ach },
        upsert: true,
      },
    }))
  );

  // 7. Daily Challenges (5 challenges, idempotent upsert by key)
  await DailyChallenge.bulkWrite(
    dailyChallengesSeedData.map((dc) => ({
      updateOne: {
        filter: { key: dc.key },
        update: { $set: dc },
        upsert: true,
      },
    }))
  );

  // 8. Development Student Account (idempotent create-if-missing)
  const studentEmail = 'student@local.dev';
  const existingStudent = await User.findOne({ email: studentEmail });
  if (!existingStudent) {
    const passwordHash = await bcrypt.hash('Student123!', 10);
    await User.create({
      name: 'Maya Explorer',
      email: studentEmail,
      passwordHash,
      role: 'student',
      avatar: 'owl',
      bio: 'Practicing English vocabulary, speaking, and treasure quests every day!',
      emailVerified: true,
      xp: 120,
      coins: 65,
      level: 'Beginner',
      adaptiveDifficulty: 'easy',
      streak: {
        current: 2,
        longest: 2,
        lastActiveDate: new Date().toISOString().slice(0, 10),
      },
    });
    console.log(`[Seed] Created local dev student: ${studentEmail} / Student123!`);
  } else {
    console.log(`[Seed] Dev student account already exists: ${studentEmail}`);
  }

  // Also ensure second sample student for leaderboard richness
  const peerEmail = 'liam.learner@local.dev';
  const existingPeer = await User.findOne({ email: peerEmail });
  if (!existingPeer) {
    const passwordHash = await bcrypt.hash('Student123!', 10);
    await User.create({
      name: 'Liam Pathfinder',
      email: peerEmail,
      passwordHash,
      role: 'student',
      avatar: 'fox',
      bio: 'Chasing the Wordsmith Citadel crown!',
      emailVerified: true,
      xp: 340,
      coins: 140,
      level: 'Intermediate',
      adaptiveDifficulty: 'medium',
      streak: {
        current: 4,
        longest: 5,
        lastActiveDate: new Date().toISOString().slice(0, 10),
      },
    });
  }

  // 9. Admin account
  await seedAdminAccount();

  const summary = {
    levels: await Level.countDocuments(),
    vocabulary: await Vocabulary.countDocuments(),
    lessons: await Lesson.countDocuments(),
    quizzes: await Quiz.countDocuments(),
    treasureStages: await TreasureStage.countDocuments(),
    achievements: await Achievement.countDocuments(),
    dailyChallenges: await DailyChallenge.countDocuments(),
  };
  return summary;
}

async function run(): Promise<void> {
  try {
    await connectDatabase();
    const summary = await seedAllData();
    console.log('[Seed] Completed idempotent local MongoDB seed:', summary);
    await disconnectDatabase();
    process.exit(0);
  } catch (error) {
    console.error('[Seed] Failed:', error);
    process.exit(1);
  }
}

const isDirectRun =
  process.argv[1] && (process.argv[1].endsWith('seed.ts') || process.argv[1].endsWith('seed.js'));

if (isDirectRun) {
  run();
}
