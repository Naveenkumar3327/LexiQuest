import mongoose, { Schema, Document } from 'mongoose';

export type AchievementCriteriaType =
  | 'xp'
  | 'streak'
  | 'quizzes_completed'
  | 'words_mastered'
  | 'treasure_stages'
  | 'speaking_completed'
  | 'lessons_completed';

export interface IAchievement extends Document {
  key: string;
  title: string;
  description: string;
  icon: string;
  category: string;
  criteriaType: AchievementCriteriaType;
  threshold: number;
  xpReward: number;
  coinReward: number;
}

const achievementSchema = new Schema<IAchievement>(
  {
    key: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    icon: { type: String, default: 'Award' },
    category: { type: String, default: 'general' },
    criteriaType: {
      type: String,
      enum: [
        'xp',
        'streak',
        'quizzes_completed',
        'words_mastered',
        'treasure_stages',
        'speaking_completed',
        'lessons_completed',
      ],
      required: true,
    },
    threshold: { type: Number, required: true, min: 1 },
    xpReward: { type: Number, default: 50 },
    coinReward: { type: Number, default: 25 },
  },
  { timestamps: true }
);

export const Achievement = mongoose.model<IAchievement>('Achievement', achievementSchema);
