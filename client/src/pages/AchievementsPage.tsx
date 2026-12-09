import { useQuery } from '@tanstack/react-query';
import { Award, CheckCircle2, Lock } from 'lucide-react';
import { api } from '../services/api';
import { ErrorState, LoadingState } from '../components/common/StateViews';
import type { AchievementItem } from '../types';

export function AchievementsPage() {
  const { data, isLoading, isError, refetch } = useQuery<{
    achievements: AchievementItem[];
  }>({
    queryKey: ['achievements'],
    queryFn: async () => (await api.get('/gamification/achievements')).data,
  });

  if (isLoading) return <LoadingState message="Loading achievements..." />;
  if (isError || !data) {
    return <ErrorState message="Failed to load achievements." onRetry={() => void refetch()} />;
  }

  const list = data.achievements || [];
  const unlockedCount = list.filter((a) => a.unlocked).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-slate-900 dark:text-white">
            Achievements &amp; Badges
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Unlock badges automatically as you earn XP, master vocabulary, and solve quests.
          </p>
        </div>

        <div className="glass-card rounded-2xl px-4 py-2.5 text-sm font-bold flex items-center gap-2">
          <Award className="w-5 h-5 text-violet-500" />
          <span>
            {unlockedCount} / {list.length} Unlocked
          </span>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {list.map((ach) => (
          <div
            key={ach._id}
            className={`rounded-2xl p-5 border transition ${
              ach.unlocked
                ? 'glass-card border-emerald-300/70 dark:border-emerald-800'
                : 'bg-slate-100/70 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 opacity-75'
            }`}
          >
            <div className="flex items-center justify-between mb-3">
              <div
                className={`w-11 h-11 rounded-xl flex items-center justify-center ${
                  ach.unlocked
                    ? 'gradient-primary text-white shadow-md'
                    : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                }`}
              >
                {ach.unlocked ? <Award className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
              </div>
              {ach.unlocked ? (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="w-4 h-4" />
                  Unlocked
                </span>
              ) : (
                <span className="text-[11px] font-bold uppercase text-slate-400">Locked</span>
              )}
            </div>

            <h2 className="font-bold text-base text-slate-900 dark:text-white mb-1">
              {ach.title}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mb-3">{ach.description}</p>

            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-indigo-600 dark:text-indigo-400">
                +{ach.xpReward} XP • +{ach.coinReward} Coins
              </span>
              {ach.unlockedAt && (
                <span className="text-slate-400">
                  {new Date(ach.unlockedAt).toLocaleDateString()}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
