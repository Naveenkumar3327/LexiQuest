import mongoose, { Schema, Document } from 'mongoose';
import type { Difficulty, LearningLevel } from './User.js';

export const VOCAB_CATEGORIES = [
  'Animals',
  'Fruits',
  'Vegetables',
  'Colors',
  'Nature',
  'Household items',
  'Transportation',
  'Education',
  'Food',
  'Human body',
  'Emotions',
  'Daily activities',
] as const;

export type VocabCategory = (typeof VOCAB_CATEGORIES)[number];

export interface IVocabulary extends Document {
  word: string;
  slug: string;
  category: VocabCategory;
  level: LearningLevel;
  difficulty: Difficulty;
  partOfSpeech: string;
  phonetic: string;
  meaning: string;
  exampleSentence: string;
  imageUrl: string;
  fallbackColor: string;
  xpReward: number;
  coinReward: number;
}

const vocabularySchema = new Schema<IVocabulary>(
  {
    word: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    category: { type: String, enum: VOCAB_CATEGORIES, required: true },
    level: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], required: true },
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'easy' },
    partOfSpeech: { type: String, default: 'noun' },
    phonetic: { type: String, default: '' },
    meaning: { type: String, required: true },
    exampleSentence: { type: String, required: true },
    imageUrl: { type: String, required: true },
    fallbackColor: { type: String, default: '#6366f1' },
    xpReward: { type: Number, default: 10 },
    coinReward: { type: Number, default: 5 },
  },
  { timestamps: true }
);

vocabularySchema.index({ category: 1, level: 1 });

export const Vocabulary = mongoose.model<IVocabulary>('Vocabulary', vocabularySchema);
