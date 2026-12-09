import type { IUser, LearningLevel } from '../models/User.js';
import { Achievement } from '../models/Achievement.js';
import { DailyChallenge, type DailyChallengeType } from '../models/DailyChallenge.js';
import { RewardTransaction, type RewardSourceType } from '../models/RewardTransaction.js';

export function getTodayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export function getYesterdayKey(): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}

export function recalculateLearningLevel(xp: number): LearningLevel {
  if (xp >= 700) return 'Advanced';
  if (xp >= 250) return 'Intermediate';
  return 'Beginner';
}

export function updateUserStreak(user: IUser): boolean {
  const today = getTodayKey();
  const yesterday = getYesterdayKey();

  if (user.streak.lastActiveDate === today) {
    if (user.streak.current === 0) {
      user.streak.current = 1;
      user.streak.longest = Math.max(user.streak.longest, 1);
      return true;
    }
    return false;
  }

  if (user.streak.lastActiveDate === yesterday) {
    user.streak.current += 1;
  } else {
    user.streak.current = 1;
  }

  user.streak.longest = Math.max(user.streak.longest, user.streak.current);
  user.streak.lastActiveDate = today;
  return true;
}

export async function awardRewardOnce(
  user: IUser,
  sourceType: RewardSourceType,
  sourceId: string,
  xp: number,
  coins: number
): Promise<{ awarded: boolean; xp: number; coins: number }> {
  try {
    await RewardTransaction.create({
      userId: user._id,
      sourceType,
      sourceId,
      xp,
      coins,
    });
    user.xp += xp;
    user.coins += coins;
    user.level = recalculateLearningLevel(user.xp);
    return { awarded: true, xp, coins };
  } catch (err: unknown) {
    if (
      typeof err === 'object' &&
      err !== null &&
      'code' in err &&
      (err as { code?: number }).code === 11000
    ) {
      return { awarded: false, xp: 0, coins: 0 };
    }
    throw err;
  }
}

export async function evaluateAchievements(user: IUser): Promise<
  Array<{
    key: string;
    title: string;
    description: string;
    xpReward: number;
    coinReward: number;
  }>
> {
  const allAchievements = await Achievement.find().lean();
  const unlockedKeys = new Set(user.unlockedAchievements.map((a) => a.key));
  const newlyUnlocked: Array<{
    key: string;
    title: string;
    description: string;
    xpReward: number;
    coinReward: number;
  }> = [];

  for (const ach of allAchievements) {
    if (unlockedKeys.has(ach.key)) continue;

    let currentValue = 0;
    switch (ach.criteriaType) {
      case 'xp':
        currentValue = user.xp;
        break;
      case 'streak':
        currentValue = user.streak.longest;
        break;
      case 'quizzes_completed':
        currentValue = user.completedQuizzes.length;
        break;
      case 'words_mastered':
        currentValue = user.stats.wordsMastered;
        break;
      case 'treasure_stages':
        currentValue = user.treasureHuntProgress.completedStages.length;
        break;
      case 'speaking_completed':
        currentValue = user.stats.speakingCompleted;
        break;
      case 'lessons_completed':
        currentValue = user.completedLessons.length;
        break;
    }

    if (currentValue >= ach.threshold) {
      user.unlockedAchievements.push({
        achievementId: ach._id,
        key: ach.key,
        unlockedAt: new Date(),
      });
      unlockedKeys.add(ach.key);

      await awardRewardOnce(
        user,
        'achievement',
        `achievement:${ach.key}`,
        ach.xpReward,
        ach.coinReward
      );

      newlyUnlocked.push({
        key: ach.key,
        title: ach.title,
        description: ach.description,
        xpReward: ach.xpReward,
        coinReward: ach.coinReward,
      });
    }
  }

  return newlyUnlocked;
}

export async function advanceDailyChallenges(
  user: IUser,
  type: DailyChallengeType,
  increment = 1
): Promise<
  Array<{
    key: string;
    title: string;
    xpReward: number;
    coinReward: number;
  }>
> {
  const today = getTodayKey();
  const matching = await DailyChallenge.find({ type, isActive: true }).lean();
  const newlyCompleted: Array<{
    key: string;
    title: string;
    xpReward: number;
    coinReward: number;
  }> = [];

  for (const ch of matching) {
    let entry = user.dailyChallengeProgress.find(
      (p) => p.date === today && String(p.challengeId) === String(ch._id)
    );
    if (!entry) {
      user.dailyChallengeProgress.push({
        date: today,
        challengeId: ch._id,
        progress: 0,
        completed: false,
        rewardClaimed: false,
      });
      entry = user.dailyChallengeProgress[user.dailyChallengeProgress.length - 1];
    }

    if (!entry.completed) {
      entry.progress = Math.min(ch.targetCount, entry.progress + increment);
      if (entry.progress >= ch.targetCount) {
        entry.completed = true;
        if (!entry.rewardClaimed) {
          const reward = await awardRewardOnce(
            user,
            'daily_challenge',
            `daily:${today}:${String(ch._id)}`,
            ch.xpReward,
            ch.coinReward
          );
          if (reward.awarded) {
            entry.rewardClaimed = true;
            newlyCompleted.push({
              key: ch.key,
              title: ch.title,
              xpReward: ch.xpReward,
              coinReward: ch.coinReward,
            });
          }
        }
      }
    }
  }

  return newlyCompleted;
}
