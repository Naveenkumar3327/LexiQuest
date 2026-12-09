import mongoose, { Schema, Document } from 'mongoose';
import type { Difficulty, LearningLevel } from './User.js';

export interface ILesson extends Document {
  slug: string;
  title: string;
  description: string;
  level: LearningLevel;
  topic: string;
  order: number;
  difficulty: Difficulty;
  estimatedMinutes: number;
  xpReward: number;
  coinReward: number;
  sections: Array<{
    heading: string;
    content: string;
    examples: string[];
    tip?: string;
  }>;
  vocabularyWords: mongoose.Types.ObjectId[];
  speakingPrompts: Array<{
    text: string;
    phonetic?: string;
    hint?: string;
  }>;
}

const lessonSchema = new Schema<ILesson>(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    level: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], required: true },
    topic: { type: String, required: true },
    order: { type: Number, required: true },
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'easy' },
    estimatedMinutes: { type: Number, default: 5 },
    xpReward: { type: Number, default: 30 },
    coinReward: { type: Number, default: 15 },
    sections: [
      {
        heading: { type: String, required: true },
        content: { type: String, required: true },
        examples: [{ type: String }],
        tip: { type: String },
      },
    ],
    vocabularyWords: [{ type: Schema.Types.ObjectId, ref: 'Vocabulary' }],
    speakingPrompts: [
      {
        text: { type: String, required: true },
        phonetic: { type: String },
        hint: { type: String },
      },
    ],
  },
  { timestamps: true }
);

export const Lesson = mongoose.model<ILesson>('Lesson', lessonSchema);
