import mongoose, { Schema, Document } from 'mongoose';
import type { Difficulty, LearningLevel } from './User.js';

export interface ITreasureStage extends Document {
  stageNumber: number;
  title: string;
  theme: string;
  description: string;
  level: LearningLevel;
  difficulty: Difficulty;
  xpReward: number;
  coinReward: number;
  mapPosition: { x: number; y: number };
  clueText: string;
  challengeType: 'riddle' | 'scramble' | 'fill_blank' | 'vocabulary_match';
  question: string;
  options: string[];
  correctAnswer: string;
  hint: string;
  treasureItemName: string;
  treasureIcon: string;
}

const treasureStageSchema = new Schema<ITreasureStage>(
  {
    stageNumber: { type: Number, required: true, unique: true, min: 1 },
    title: { type: String, required: true },
    theme: { type: String, required: true },
    description: { type: String, required: true },
    level: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], required: true },
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'easy' },
    xpReward: { type: Number, default: 50 },
    coinReward: { type: Number, default: 30 },
    mapPosition: {
      x: { type: Number, required: true },
      y: { type: Number, required: true },
    },
    clueText: { type: String, required: true },
    challengeType: {
      type: String,
      enum: ['riddle', 'scramble', 'fill_blank', 'vocabulary_match'],
      default: 'riddle',
    },
    question: { type: String, required: true },
    options: [{ type: String, required: true }],
    correctAnswer: { type: String, required: true },
    hint: { type: String, required: true },
    treasureItemName: { type: String, required: true },
    treasureIcon: { type: String, default: 'Gem' },
  },
  { timestamps: true }
);

export const TreasureStage = mongoose.model<ITreasureStage>('TreasureStage', treasureStageSchema);
