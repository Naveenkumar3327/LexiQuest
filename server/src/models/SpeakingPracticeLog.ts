import mongoose, { Schema, Document } from 'mongoose';

export interface ISpeakingPracticeLog extends Document {
  userId: mongoose.Types.ObjectId;
  targetText: string;
  spokenText: string;
  similarityScore: number;
  matchedWords: string[];
  missedWords: string[];
  xpAwarded: number;
  coinsAwarded: number;
  createdAt: Date;
}

const speakingPracticeLogSchema = new Schema<ISpeakingPracticeLog>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    targetText: { type: String, required: true },
    spokenText: { type: String, required: true },
    similarityScore: { type: Number, required: true, min: 0, max: 100 },
    matchedWords: [{ type: String }],
    missedWords: [{ type: String }],
    xpAwarded: { type: Number, default: 0 },
    coinsAwarded: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const SpeakingPracticeLog = mongoose.model<ISpeakingPracticeLog>(
  'SpeakingPracticeLog',
  speakingPracticeLogSchema
);
