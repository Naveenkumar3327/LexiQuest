import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { CheckCircle2, Flame, Target, Zap } from 'lucide-react';
import { api } from '../services/api';
import { useAuthStore } from '../store/authStore';
import { AnimatedProgressBar, ErrorState, LoadingState } from '../components/common/StateViews';
import type { DailyChallengeItem } from '../types';

export function ChallengesPage() {
  const user = useAuthStore((s) => s.user);

  const { data, isLoading, isError, refetch } = useQuery<{
    date: string;
    challenges: DailyChallengeItem[];
  }>({
    queryKey: ['daily-challenges'],
    queryFn: async () => (await api.get('/gamification/daily-challenges')).data,
  });

  if (isLoading) return <LoadingState message="Loading daily challenges..." />;
  if (isError || !data) {
    return (
      <ErrorState
        message="Unable to load daily challenges."
        onRetry={() => void refetch()}
      />
    );
  }

  const routeForType = (type: string) => {
    switch (type) {
      case 'vocabulary':
        return '/vocabulary';
      case 'quiz':
        return '/quizzes';
      case 'speaking':
        return '/speaking';
      case 'treasure':
        return '/treasure-hunt';
      default:
        return '/levels';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-slate-900 dark:text-white">
            Daily Challenges &amp; Streak System
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Complete today&apos;s goals ({data.date}) to earn bonus XP and keep your streak burning!
          </p>
        </div>

        <div className="rounded-2xl px-5 py-3 bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-md flex items-center gap-3">
          <Flame className="w-7 h-7" />
          <div>
            <p className="text-xs font-bold uppercase text-amber-100">Active Streak</p>
            <p className="text-lg font-display font-extrabold">
              {user?.streak?.current ?? 0} Days (Best: {user?.streak?.longest ?? 0})
            </p>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-5">
        {data.challenges.map((ch) => (
          <div key={ch._id} className="glass-card rounded-2xl p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 capitalize">
                  <Target className="w-3.5 h-3.5" />
                  {ch.type}
                </span>
                {ch.completed && (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="w-4 h-4" />
                    Completed
                  </span>
                )}
              </div>

              <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-1">{ch.title}</h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">{ch.description}</p>

              <AnimatedProgressBar
                value={ch.progress}
                max={ch.targetCount}
                colorClass={
                  ch.completed
                    ? 'from-emerald-500 to-teal-500'
                    : 'from-indigo-500 via-violet-500 to-sky-500'
                }
                label={`Progress (${ch.progress} / ${ch.targetCount})`}
              />
            </div>

            <div className="flex items-center justify-between mt-5 pt-4 border-t border-slate-200/70 dark:border-slate-800">
              <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600 dark:text-amber-400">
                <Zap className="w-4 h-4" />+{ch.xpReward} XP • +{ch.coinReward} Coins
              </span>
              <Link
                to={routeForType(ch.type)}
                className="px-4 py-2 rounded-xl gradient-primary text-white text-xs font-bold hover:opacity-95 transition"
              >
                {ch.completed ? 'Practice More' : 'Go Complete'}
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
