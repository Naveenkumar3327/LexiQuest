export type LearningLevel = 'Beginner' | 'Intermediate' | 'Advanced';
export type Difficulty = 'easy' | 'medium' | 'hard';
export type UserRole = 'student' | 'admin';

export interface User {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar: string;
  bio: string;
  emailVerified: boolean;
  xp: number;
  coins: number;
  level: LearningLevel;
  adaptiveDifficulty: Difficulty;
  streak: {
    current: number;
    longest: number;
    lastActiveDate: string | null;
  };
  stats: {
    totalCorrect: number;
    totalIncorrect: number;
    totalTimeSeconds: number;
    quizzesCompleted: number;
    wordsMastered: number;
    speakingCompleted: number;
  };
  topicPerformance: Array<{
    topic: string;
    correct: number;
    incorrect: number;
    accuracy: number;
  }>;
  unlockedAchievements: Array<{
    achievementId: string;
    key: string;
    unlockedAt: string;
  }>;
  completedLessons: Array<{
    lessonId: string;
    score: number;
    completedAt: string;
  }>;
  completedQuizzes: Array<{
    quizId: string;
    bestScore: number;
    attempts: number;
    lastAttemptAt: string;
    rewardClaimed: boolean;
  }>;
  treasureHuntProgress: {
    currentStageNumber: number;
    completedStages: Array<{
      stageNumber: number;
      stageId: string;
      stars: number;
      completedAt: string;
      rewardClaimed: boolean;
    }>;
  };
  createdAt?: string;
}

export interface LevelInfo {
  _id: string;
  key: LearningLevel;
  title: string;
  description: string;
  order: number;
  minXpRequired: number;
  badgeIcon: string;
  colorGradient: string;
  topics: string[];
  totalLessons?: number;
  completedLessonsCount?: number;
  totalQuizzes?: number;
  completedQuizzesCount?: number;
}

export interface VocabularyWord {
  _id: string;
  word: string;
  slug: string;
  category: string;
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
  mastered?: boolean;
  attempts?: number;
}

export interface Lesson {
  _id: string;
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
  vocabularyWords: VocabularyWord[];
  speakingPrompts: Array<{
    text: string;
    phonetic?: string;
    hint?: string;
  }>;
  completed?: boolean;
}

export interface QuizQuestion {
  questionText: string;
  type: 'multiple_choice' | 'fill_blank' | 'picture_match';
  options: string[];
  correctAnswer: string;
  explanation: string;
  imageUrl?: string;
}

export interface Quiz {
  _id: string;
  slug: string;
  title: string;
  description: string;
  level: LearningLevel;
  topic: string;
  difficulty: Difficulty;
  xpReward: number;
  coinReward: number;
  timeLimitSeconds: number;
  questions: QuizQuestion[];
  bestScore?: number | null;
  attempts?: number;
  rewardClaimed?: boolean;
}

export interface TreasureStage {
  _id: string;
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
  unlocked?: boolean;
  completed?: boolean;
}

export interface AchievementItem {
  _id: string;
  key: string;
  title: string;
  description: string;
  icon: string;
  category: string;
  criteriaType: string;
  threshold: number;
  xpReward: number;
  coinReward: number;
  unlocked: boolean;
  unlockedAt: string | null;
}

export interface DailyChallengeItem {
  _id: string;
  key: string;
  title: string;
  description: string;
  type: string;
  targetCount: number;
  xpReward: number;
  coinReward: number;
  progress: number;
  completed: boolean;
  rewardClaimed: boolean;
}

export interface AdaptiveSummary {
  currentDifficulty: Difficulty;
  recommendedLevel: LearningLevel;
  overallAccuracy: number;
  totalCorrect: number;
  totalIncorrect: number;
  totalTimeSeconds: number;
  weakTopics: Array<{ topic: string; correct: number; incorrect: number; accuracy: number }>;
  strongTopics: Array<{ topic: string; correct: number; incorrect: number; accuracy: number }>;
  topicPerformance: Array<{ topic: string; correct: number; incorrect: number; accuracy: number }>;
  rules: Array<{ range: string; effect: string }>;
}
