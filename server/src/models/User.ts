import mongoose, { Schema, Document } from 'mongoose';

export type LearningLevel = 'Beginner' | 'Intermediate' | 'Advanced';
export type Difficulty = 'easy' | 'medium' | 'hard';
export type UserRole = 'student' | 'admin';

export interface ITopicPerformance {
  topic: string;
  correct: number;
  incorrect: number;
  accuracy: number;
}

export interface IUser extends Document {
  name: string;
  username?: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  avatar: string;
  bio: string;
  emailVerified: boolean;
  verificationCode?: string;
  xp: number;
  coins: number;
  level: LearningLevel;
  adaptiveDifficulty: Difficulty;
  streak: {
    current: number;
    longest: number;
    lastActiveDate: string | null;
  };
  stats: {
    totalCorrect: number;
    totalIncorrect: number;
    totalTimeSeconds: number;
    quizzesCompleted: number;
    wordsMastered: number;
    speakingCompleted: number;
  };
  topicPerformance: ITopicPerformance[];
  unlockedAchievements: Array<{
    achievementId: mongoose.Types.ObjectId;
    key: string;
    unlockedAt: Date;
  }>;
  completedLessons: Array<{
    lessonId: mongoose.Types.ObjectId;
    score: number;
    completedAt: Date;
  }>;
  completedQuizzes: Array<{
    quizId: mongoose.Types.ObjectId;
    bestScore: number;
    attempts: number;
    lastAttemptAt: Date;
    rewardClaimed: boolean;
  }>;
  treasureHuntProgress: {
    currentStageNumber: number;
    completedStages: Array<{
      stageNumber: number;
      stageId: mongoose.Types.ObjectId;
      stars: number;
      completedAt: Date;
      rewardClaimed: boolean;
    }>;
  };
  masteredVocabulary: Array<{
    vocabularyId: mongoose.Types.ObjectId;
    attempts: number;
    correctCount: number;
    lastPracticedAt: Date;
    mastered: boolean;
  }>;
  dailyChallengeProgress: Array<{
    date: string;
    challengeId: mongoose.Types.ObjectId;
    progress: number;
    completed: boolean;
    rewardClaimed: boolean;
  }>;
  refreshTokenHashes: string[];
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    username: { type: String, unique: true, sparse: true, lowercase: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['student', 'admin'], default: 'student' },
    avatar: { type: String, default: 'owl' },
    bio: { type: String, default: 'Excited English learner exploring new words every day!', maxlength: 240 },
    emailVerified: { type: Boolean, default: true },
    verificationCode: { type: String },
    xp: { type: Number, default: 0, min: 0 },
    coins: { type: Number, default: 0, min: 0 },
    level: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], default: 'Beginner' },
    adaptiveDifficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'easy' },
    streak: {
      current: { type: Number, default: 0 },
      longest: { type: Number, default: 0 },
      lastActiveDate: { type: String, default: null },
    },
    stats: {
      totalCorrect: { type: Number, default: 0 },
      totalIncorrect: { type: Number, default: 0 },
      totalTimeSeconds: { type: Number, default: 0 },
      quizzesCompleted: { type: Number, default: 0 },
      wordsMastered: { type: Number, default: 0 },
      speakingCompleted: { type: Number, default: 0 },
    },
    topicPerformance: [
      {
        topic: { type: String, required: true },
        correct: { type: Number, default: 0 },
        incorrect: { type: Number, default: 0 },
        accuracy: { type: Number, default: 0 },
      },
    ],
    unlockedAchievements: [
      {
        achievementId: { type: Schema.Types.ObjectId, ref: 'Achievement', required: true },
        key: { type: String, required: true },
        unlockedAt: { type: Date, default: Date.now },
      },
    ],
    completedLessons: [
      {
        lessonId: { type: Schema.Types.ObjectId, ref: 'Lesson', required: true },
        score: { type: Number, default: 100 },
        completedAt: { type: Date, default: Date.now },
      },
    ],
    completedQuizzes: [
      {
        quizId: { type: Schema.Types.ObjectId, ref: 'Quiz', required: true },
        bestScore: { type: Number, default: 0 },
        attempts: { type: Number, default: 0 },
        lastAttemptAt: { type: Date, default: Date.now },
        rewardClaimed: { type: Boolean, default: false },
      },
    ],
    treasureHuntProgress: {
      currentStageNumber: { type: Number, default: 1 },
      completedStages: [
        {
          stageNumber: { type: Number, required: true },
          stageId: { type: Schema.Types.ObjectId, ref: 'TreasureStage', required: true },
          stars: { type: Number, default: 3 },
          completedAt: { type: Date, default: Date.now },
          rewardClaimed: { type: Boolean, default: false },
        },
      ],
    },
    masteredVocabulary: [
      {
        vocabularyId: { type: Schema.Types.ObjectId, ref: 'Vocabulary', required: true },
        attempts: { type: Number, default: 0 },
        correctCount: { type: Number, default: 0 },
        lastPracticedAt: { type: Date, default: Date.now },
        mastered: { type: Boolean, default: false },
      },
    ],
    dailyChallengeProgress: [
      {
        date: { type: String, required: true },
        challengeId: { type: Schema.Types.ObjectId, ref: 'DailyChallenge', required: true },
        progress: { type: Number, default: 0 },
        completed: { type: Boolean, default: false },
        rewardClaimed: { type: Boolean, default: false },
      },
    ],
    refreshTokenHashes: [{ type: String }],
  },
  { timestamps: true }
);

export const User = mongoose.model<IUser>('User', userSchema);
