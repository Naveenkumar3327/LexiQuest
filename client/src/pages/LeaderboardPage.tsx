import { useQuery } from '@tanstack/react-query';
import { Flame, Medal, Trophy, Zap } from 'lucide-react';
import { api } from '../services/api';
import { EmptyState, ErrorState, LoadingState } from '../components/common/StateViews';

interface LeaderRow {
  rank: number;
  _id: string;
  name: string;
  avatar: string;
  level: string;
  xp: number;
  coins: number;
  streak: number;
  wordsMastered: number;
  achievementsCount: number;
  isCurrentUser: boolean;
}

const avatarEmoji: Record<string, string> = {
  owl: '🦉',
  fox: '🦊',
  panda: '🐼',
  dragon: '🐉',
  astronaut: '👩‍🚀',
  crown: '👑',
};

export function LeaderboardPage() {
  const { data, isLoading, isError, refetch } = useQuery<{ leaderboard: LeaderRow[] }>({
    queryKey: ['leaderboard'],
    queryFn: async () => (await api.get('/gamification/leaderboard')).data,
  });

  if (isLoading) return <LoadingState message="Loading leaderboard rankings..." />;
  if (isError || !data) {
    return <ErrorState message="Unable to load leaderboard." onRetry={() => void refetch()} />;
  }

  const rows = data.leaderboard || [];

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-slate-900 dark:text-white flex items-center gap-2.5">
          <Trophy className="w-7 h-7 text-amber-500" />
          Student Leaderboard
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Compete kindly with fellow learners by earning XP, mastering words, and keeping streaks!
        </p>
      </div>

      {rows.length === 0 ? (
        <EmptyState title="No student rankings yet" />
      ) : (
        <div className="glass-card rounded-3xl overflow-hidden">
          <div className="divide-y divide-slate-200/70 dark:divide-slate-800">
            {rows.map((row) => (
              <div
                key={row._id}
                className={`flex items-center justify-between gap-4 px-5 py-4 transition ${
                  row.isCurrentUser ? 'bg-indigo-50/80 dark:bg-indigo-950/50' : ''
                }`}
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center font-extrabold text-sm shrink-0 ${
                      row.rank === 1
                        ? 'bg-amber-400 text-amber-950'
                        : row.rank === 2
                        ? 'bg-slate-300 text-slate-900'
                        : row.rank === 3
                        ? 'bg-orange-300 text-orange-950'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {row.rank <= 3 ? <Medal className="w-4 h-4" /> : row.rank}
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-950 flex items-center justify-center text-xl shrink-0">
                    {avatarEmoji[row.avatar] || '🦉'}
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-sm text-slate-900 dark:text-white truncate">
                      {row.name} {row.isCurrentUser && <span className="text-indigo-600">(You)</span>}
                    </p>
                    <p className="text-xs text-slate-500">
                      {row.level} • {row.wordsMastered} words • {row.achievementsCount} badges
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 shrink-0 text-xs sm:text-sm font-bold">
                  <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400">
                    <Flame className="w-4 h-4" />
                    {row.streak}d
                  </span>
                  <span className="inline-flex items-center gap-1 text-indigo-600 dark:text-indigo-400">
                    <Zap className="w-4 h-4" />
                    {row.xp} XP
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
