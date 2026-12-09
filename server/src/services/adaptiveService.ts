import type { Difficulty, ITopicPerformance, IUser, LearningLevel } from '../models/User.js';

export interface AdaptiveDecision {
  previousDifficulty: Difficulty;
  nextDifficulty: Difficulty;
  action: 'increase' | 'maintain' | 'revise';
  message: string;
}

const DIFFICULTIES: Difficulty[] = ['easy', 'medium', 'hard'];

export function evaluateAdaptiveDifficulty(
  currentDifficulty: Difficulty,
  scorePercent: number
): AdaptiveDecision {
  const currentIdx = DIFFICULTIES.indexOf(currentDifficulty);

  if (scorePercent >= 80) {
    const nextIdx = Math.min(DIFFICULTIES.length - 1, currentIdx + 1);
    const nextDifficulty = DIFFICULTIES[nextIdx];
    const upgraded = nextDifficulty !== currentDifficulty;
    return {
      previousDifficulty: currentDifficulty,
      nextDifficulty,
      action: 'increase',
      message: upgraded
        ? `Awesome score (${scorePercent}%)! Difficulty stepped up from ${currentDifficulty} to ${nextDifficulty}.`
        : `Outstanding mastery (${scorePercent}%)! You are excelling at the highest (${nextDifficulty}) difficulty.`,
    };
  }

  if (scorePercent >= 50) {
    return {
      previousDifficulty: currentDifficulty,
      nextDifficulty: currentDifficulty,
      action: 'maintain',
      message: `Steady progress (${scorePercent}%). Keep practicing at ${currentDifficulty} difficulty to build fluency.`,
    };
  }

  const nextIdx = Math.max(0, currentIdx - 1);
  const nextDifficulty = DIFFICULTIES[nextIdx];
  return {
    previousDifficulty: currentDifficulty,
    nextDifficulty,
    action: 'revise',
    message:
      nextDifficulty !== currentDifficulty
        ? `Score was ${scorePercent}%. We recommend revising core lessons and stepping down to ${nextDifficulty} questions.`
        : `Score was ${scorePercent}%. Let's review the lesson notes and try easier warm-up questions first.`,
  };
}

export function updateTopicStats(
  existing: ITopicPerformance[],
  topic: string,
  correctCount: number,
  incorrectCount: number
): ITopicPerformance[] {
  const list = existing.map((t) => ({
    topic: t.topic,
    correct: t.correct,
    incorrect: t.incorrect,
    accuracy: t.accuracy,
  }));

  const found = list.find((item) => item.topic === topic);
  if (found) {
    found.correct += correctCount;
    found.incorrect += incorrectCount;
    const total = found.correct + found.incorrect;
    found.accuracy = total > 0 ? Math.round((found.correct / total) * 100) : 0;
  } else {
    const total = correctCount + incorrectCount;
    list.push({
      topic,
      correct: correctCount,
      incorrect: incorrectCount,
      accuracy: total > 0 ? Math.round((correctCount / total) * 100) : 0,
    });
  }

  return list;
}

export function getAdaptiveSummary(user: IUser) {
  const totalAnswers = user.stats.totalCorrect + user.stats.totalIncorrect;
  const overallAccuracy =
    totalAnswers > 0 ? Math.round((user.stats.totalCorrect / totalAnswers) * 100) : 0;

  const weakTopics = user.topicPerformance.filter((t) => t.accuracy < 65);
  const strongTopics = user.topicPerformance.filter((t) => t.accuracy >= 80);

  const recommendedLevel: LearningLevel =
    user.adaptiveDifficulty === 'hard'
      ? 'Advanced'
      : user.adaptiveDifficulty === 'medium'
      ? 'Intermediate'
      : 'Beginner';

  return {
    currentDifficulty: user.adaptiveDifficulty,
    recommendedLevel,
    overallAccuracy,
    totalCorrect: user.stats.totalCorrect,
    totalIncorrect: user.stats.totalIncorrect,
    totalTimeSeconds: user.stats.totalTimeSeconds,
    weakTopics,
    strongTopics,
    topicPerformance: user.topicPerformance,
    rules: [
      { range: '80% – 100%', effect: 'Increase difficulty gradually' },
      { range: '50% – 79%', effect: 'Continue current difficulty' },
      { range: '0% – 49%', effect: 'Recommend revision and easier questions' },
    ],
  };
}
