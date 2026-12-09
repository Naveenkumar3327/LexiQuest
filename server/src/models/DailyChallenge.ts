import mongoose, { Schema, Document } from 'mongoose';

export type DailyChallengeType = 'quiz' | 'vocabulary' | 'speaking' | 'treasure' | 'lesson';

export interface IDailyChallenge extends Document {
  key: string;
  title: string;
  description: string;
  type: DailyChallengeType;
  targetCount: number;
  xpReward: number;
  coinReward: number;
  isActive: boolean;
}

const dailyChallengeSchema = new Schema<IDailyChallenge>(
  {
    key: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    type: {
      type: String,
      enum: ['quiz', 'vocabulary', 'speaking', 'treasure', 'lesson'],
      required: true,
    },
    targetCount: { type: Number, required: true, min: 1 },
    xpReward: { type: Number, default: 40 },
    coinReward: { type: Number, default: 20 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const DailyChallenge = mongoose.model<IDailyChallenge>('DailyChallenge', dailyChallengeSchema);
