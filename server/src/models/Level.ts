import mongoose, { Schema, Document } from 'mongoose';
import type { LearningLevel } from './User.js';

export interface ILevel extends Document {
  key: LearningLevel;
  title: string;
  description: string;
  order: number;
  minXpRequired: number;
  badgeIcon: string;
  colorGradient: string;
  topics: string[];
}

const levelSchema = new Schema<ILevel>(
  {
    key: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      required: true,
      unique: true,
    },
    title: { type: String, required: true },
    description: { type: String, required: true },
    order: { type: Number, required: true },
    minXpRequired: { type: Number, default: 0 },
    badgeIcon: { type: String, default: 'Sparkles' },
    colorGradient: { type: String, default: 'from-indigo-500 to-sky-500' },
    topics: [{ type: String }],
  },
  { timestamps: true }
);

export const Level = mongoose.model<ILevel>('Level', levelSchema);
