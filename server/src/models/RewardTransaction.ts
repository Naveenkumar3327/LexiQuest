import mongoose, { Schema, Document } from 'mongoose';

export type RewardSourceType =
  | 'lesson'
  | 'quiz'
  | 'vocabulary'
  | 'speaking'
  | 'treasure'
  | 'achievement'
  | 'daily_challenge';

export interface IRewardTransaction extends Document {
  userId: mongoose.Types.ObjectId;
  sourceType: RewardSourceType;
  sourceId: string;
  xp: number;
  coins: number;
  createdAt: Date;
}

const rewardTransactionSchema = new Schema<IRewardTransaction>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    sourceType: {
      type: String,
      enum: ['lesson', 'quiz', 'vocabulary', 'speaking', 'treasure', 'achievement', 'daily_challenge'],
      required: true,
    },
    sourceId: { type: String, required: true },
    xp: { type: Number, required: true, min: 0 },
    coins: { type: Number, required: true, min: 0 },
  },
  { timestamps: true }
);

rewardTransactionSchema.index({ userId: 1, sourceType: 1, sourceId: 1 }, { unique: true });

export const RewardTransaction = mongoose.model<IRewardTransaction>(
  'RewardTransaction',
  rewardTransactionSchema
);
