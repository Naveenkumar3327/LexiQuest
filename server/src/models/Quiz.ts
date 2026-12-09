import mongoose, { Schema, Document } from 'mongoose';
import type { Difficulty, LearningLevel } from './User.js';

export interface IQuizQuestion {
  questionText: string;
  type: 'multiple_choice' | 'fill_blank' | 'picture_match';
  options: string[];
  correctAnswer: string;
  explanation: string;
  imageUrl?: string;
}

export interface IQuiz extends Document {
  slug: string;
  title: string;
  description: string;
  level: LearningLevel;
  topic: string;
  difficulty: Difficulty;
  xpReward: number;
  coinReward: number;
  timeLimitSeconds: number;
  questions: IQuizQuestion[];
}

const quizSchema = new Schema<IQuiz>(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    level: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], required: true },
    topic: { type: String, required: true },
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'easy' },
    xpReward: { type: Number, default: 40 },
    coinReward: { type: Number, default: 20 },
    timeLimitSeconds: { type: Number, default: 180 },
    questions: [
      {
        questionText: { type: String, required: true },
        type: {
          type: String,
          enum: ['multiple_choice', 'fill_blank', 'picture_match'],
          default: 'multiple_choice',
        },
        options: [{ type: String, required: true }],
        correctAnswer: { type: String, required: true },
        explanation: { type: String, required: true },
        imageUrl: { type: String },
      },
    ],
  },
  { timestamps: true }
);

export const Quiz = mongoose.model<IQuiz>('Quiz', quizSchema);
