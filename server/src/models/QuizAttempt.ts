import mongoose, { Schema, Document } from 'mongoose';
import type { Difficulty, LearningLevel } from './User.js';

export interface IQuizAttempt extends Document {
  userId: mongoose.Types.ObjectId;
  quizId: mongoose.Types.ObjectId;
  topic: string;
  level: LearningLevel;
  difficulty: Difficulty;
  score: number;
  correctCount: number;
  incorrectCount: number;
  totalQuestions: number;
  timeTakenSeconds: number;
  xpAwarded: number;
  coinsAwarded: number;
  answers: Array<{
    questionIndex: number;
    selectedAnswer: string;
    isCorrect: boolean;
  }>;
  adaptiveRecommendation: {
    previousDifficulty: Difficulty;
    nextDifficulty: Difficulty;
    action: 'increase' | 'maintain' | 'revise';
    message: string;
  };
  createdAt: Date;
}

const quizAttemptSchema = new Schema<IQuizAttempt>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    quizId: { type: Schema.Types.ObjectId, ref: 'Quiz', required: true },
    topic: { type: String, required: true },
    level: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], required: true },
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'], required: true },
    score: { type: Number, required: true, min: 0, max: 100 },
    correctCount: { type: Number, required: true },
    incorrectCount: { type: Number, required: true },
    totalQuestions: { type: Number, required: true },
    timeTakenSeconds: { type: Number, default: 0 },
    xpAwarded: { type: Number, default: 0 },
    coinsAwarded: { type: Number, default: 0 },
    answers: [
      {
        questionIndex: { type: Number, required: true },
        selectedAnswer: { type: String, required: true },
        isCorrect: { type: Boolean, required: true },
      },
    ],
    adaptiveRecommendation: {
      previousDifficulty: { type: String, enum: ['easy', 'medium', 'hard'], required: true },
      nextDifficulty: { type: String, enum: ['easy', 'medium', 'hard'], required: true },
      action: { type: String, enum: ['increase', 'maintain', 'revise'], required: true },
      message: { type: String, required: true },
    },
  },
  { timestamps: true }
);

export const QuizAttempt = mongoose.model<IQuizAttempt>('QuizAttempt', quizAttemptSchema);
