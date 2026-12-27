import { z } from 'zod';
import { VOCAB_CATEGORIES } from '../models/Vocabulary.js';

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  email: z.string().trim().email('Valid email is required').toLowerCase(),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters')
    .max(100),
});

export const loginSchema = z.object({
  email: z.string().trim().min(1, 'Email or username is required').max(254).toLowerCase(),
  password: z.string().min(1, 'Password is required'),
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  avatar: z.string().trim().min(1).max(40).optional(),
  bio: z.string().trim().max(240).optional(),
  level: z.enum(['Beginner', 'Intermediate', 'Advanced']).optional(),
});

export const submitQuizSchema = z.object({
  answers: z
    .array(
      z.object({
        questionIndex: z.number().int().min(0),
        selectedAnswer: z.string().min(1),
      })
    )
    .min(1, 'At least one answer is required'),
  timeTakenSeconds: z.number().int().min(0).max(7200).default(30),
});

export const speakingCompareSchema = z.object({
  targetText: z.string().trim().min(1, 'Target text is required').max(500),
  spokenText: z.string().trim().min(1, 'Spoken text is required').max(500),
});

export const treasureSubmitSchema = z.object({
  answer: z.string().trim().min(1, 'An answer is required'),
});

export const vocabularyCreateSchema = z.object({
  word: z.string().trim().min(1).max(80),
  category: z.enum(VOCAB_CATEGORIES),
  level: z.enum(['Beginner', 'Intermediate', 'Advanced']),
  difficulty: z.enum(['easy', 'medium', 'hard']).default('easy'),
  partOfSpeech: z.string().trim().min(1).max(40).default('noun'),
  phonetic: z.string().trim().max(80).default(''),
  meaning: z.string().trim().min(3).max(400),
  exampleSentence: z.string().trim().min(3).max(400),
  imageUrl: z.string().trim().min(1).default('/images/vocab/default.svg'),
  fallbackColor: z.string().trim().default('#6366f1'),
  xpReward: z.number().int().min(1).max(500).default(15),
  coinReward: z.number().int().min(1).max(500).default(8),
});

export const vocabularyUpdateSchema = vocabularyCreateSchema.partial();

export const quizCreateSchema = z.object({
  title: z.string().trim().min(3).max(120),
  description: z.string().trim().min(3).max(400),
  level: z.enum(['Beginner', 'Intermediate', 'Advanced']),
  topic: z.string().trim().min(2).max(100),
  difficulty: z.enum(['easy', 'medium', 'hard']).default('easy'),
  xpReward: z.number().int().min(5).max(500).default(45),
  coinReward: z.number().int().min(1).max(500).default(20),
  timeLimitSeconds: z.number().int().min(30).max(1800).default(180),
  questions: z
    .array(
      z.object({
        questionText: z.string().trim().min(3),
        type: z.enum(['multiple_choice', 'fill_blank', 'picture_match']).default('multiple_choice'),
        options: z.array(z.string().trim().min(1)).min(2).max(6),
        correctAnswer: z.string().trim().min(1),
        explanation: z.string().trim().min(3),
        imageUrl: z.string().trim().optional(),
      })
    )
    .min(1),
});

export const quizUpdateSchema = quizCreateSchema.partial();

export const treasureStageUpdateSchema = z.object({
  title: z.string().trim().min(2).max(100).optional(),
  theme: z.string().trim().min(2).max(100).optional(),
  description: z.string().trim().min(3).max(400).optional(),
  level: z.enum(['Beginner', 'Intermediate', 'Advanced']).optional(),
  difficulty: z.enum(['easy', 'medium', 'hard']).optional(),
  xpReward: z.number().int().min(10).max(500).optional(),
  coinReward: z.number().int().min(5).max(500).optional(),
  clueText: z.string().trim().min(3).optional(),
  question: z.string().trim().min(3).optional(),
  options: z.array(z.string().trim().min(1)).min(2).max(6).optional(),
  correctAnswer: z.string().trim().min(1).optional(),
  hint: z.string().trim().min(2).optional(),
  treasureItemName: z.string().trim().min(2).optional(),
});

export const treasureStageCreateSchema = z.object({
  stageNumber: z.number().int().min(1).max(50),
  title: z.string().trim().min(2).max(100),
  theme: z.string().trim().min(2).max(100),
  description: z.string().trim().min(3).max(400),
  level: z.enum(['Beginner', 'Intermediate', 'Advanced']).default('Beginner'),
  difficulty: z.enum(['easy', 'medium', 'hard']).default('easy'),
  xpReward: z.number().int().min(10).max(500).default(50),
  coinReward: z.number().int().min(5).max(500).default(30),
  mapPosition: z
    .object({
      x: z.number().min(5).max(95),
      y: z.number().min(10).max(90),
    })
    .default({ x: 50, y: 50 }),
  clueText: z.string().trim().min(3),
  challengeType: z.enum(['riddle', 'scramble', 'fill_blank', 'vocabulary_match']).default('riddle'),
  question: z.string().trim().min(3),
  options: z.array(z.string().trim().min(1)).min(2).max(6),
  correctAnswer: z.string().trim().min(1),
  hint: z.string().trim().min(2),
  treasureItemName: z.string().trim().min(2),
  treasureIcon: z.string().trim().default('Gem'),
});
