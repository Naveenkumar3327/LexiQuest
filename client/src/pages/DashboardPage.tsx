import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  Award,
  BookOpen,
  Compass,
  Flame,
  GraduationCap,
  Map,
  Mic,
  Sparkles,
  Target,
  Trophy,
  Zap,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { api } from '../services/api';
import { AnimatedProgressBar, ErrorState, LoadingState } from '../components/common/StateViews';
import { MascotCompanion } from '../components/common/MascotCompanion';
import type { AdaptiveSummary, DailyChallengeItem, User } from '../types';

interface DashboardResponse {
  user: User;
  rank: number;
  adaptive: AdaptiveSummary;
  dailyChallenges: DailyChallengeItem[];
  recentAttempts: Array<{
    _id: string;
    score: number;
    topic: string;
    createdAt: string;
    quizId?: { title: string };
  }>;
  counts: {
    totalVocab: number;
    totalLessons: number;
    totalQuizzes: number;
    totalTreasureStages: number;
    totalAchievements: number;
    unlockedAchievements: number;
    completedLessons: number;
    completedQuizzes: number;
    wordsMastered: number;
    treasureStagesCompleted: number;
  };
}

export function DashboardPage() {
  const { data, isLoading, isError, refetch } = useQuery<DashboardResponse>({
    queryKey: ['dashboard'],
    queryFn: async () => (await api.get('/gamification/dashboard')).data,
  });

  if (isLoading) return <LoadingState message="Loading your learning dashboard..." />;
  if (isError || !data) {
    return (
      <ErrorState
        message="Could not fetch dashboard data from local MongoDB."
        onRetry={() => void refetch()}
      />
    );
  }

  const { user, rank, adaptive, dailyChallenges, recentAttempts, counts } = data;
  const nextXpGoal = user.xp < 250 ? 250 : user.xp < 700 ? 700 : 1200;

  const chartData = recentAttempts
    .slice()
    .reverse()
    .map((a, i) => ({
      name: a.quizId?.title?.slice(0, 12) || `Quiz ${i + 1}`,
      score: a.score,
    }));

  const quickActions = [
    { to: '/vocabulary', label: 'Picture Vocab', sub: `${counts.wordsMastered}/${counts.totalVocab} mastered`, icon: BookOpen, color: 'from-indigo-500 to-violet-500' },
    { to: '/quizzes', label: 'Quiz Engine', sub: `${counts.completedQuizzes}/${counts.totalQuizzes} completed`, icon: Compass, color: 'from-sky-500 to-indigo-500' },
    { to: '/treasure-hunt', label: 'Treasure Hunt', sub: `${counts.treasureStagesCompleted}/${counts.totalTreasureStages} stages`, icon: Map, color: 'from-amber-500 to-orange-500' },
    { to: '/speaking', label: 'Speaking Lab', sub: `${user.stats.speakingCompleted} drills done`, icon: Mic, color: 'from-emerald-500 to-sky-500' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-slate-900 dark:text-white">
            Learning Dashboard
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Track your XP, adaptive difficulty, daily challenges, and adventure progress.
          </p>
        </div>
        <MascotCompanion
          mood={user.streak.current > 0 ? 'celebrate' : 'idle'}
          message={`Adaptive mode: ${adaptive.currentDifficulty.toUpperCase()} • Rank #${rank}`}
        />
      </div>

      {/* Top KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl p-5 bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-glow"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-100">Total XP</span>
            <Zap className="w-5 h-5 text-amber-300" />
          </div>
          <p className="text-3xl font-display font-extrabold">{user.xp}</p>
          <p className="text-xs text-indigo-100 mt-1">Level: {user.level}</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="glass-card rounded-2xl p-5"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Streak</span>
            <Flame className="w-5 h-5 text-amber-500" />
          </div>
          <p className="text-3xl font-display font-extrabold text-slate-900 dark:text-white">
            {user.streak.current} days
          </p>
          <p className="text-xs text-slate-500 mt-1">Longest: {user.streak.longest} days</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card rounded-2xl p-5"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Accuracy</span>
            <Sparkles className="w-5 h-5 text-violet-500" />
          </div>
          <p className="text-3xl font-display font-extrabold text-slate-900 dark:text-white">
            {adaptive.overallAccuracy}%
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Difficulty: <span className="capitalize font-semibold">{adaptive.currentDifficulty}</span>
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="glass-card rounded-2xl p-5"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Leaderboard</span>
            <Trophy className="w-5 h-5 text-sky-500" />
          </div>
          <p className="text-3xl font-display font-extrabold text-slate-900 dark:text-white">
            #{rank}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {counts.unlockedAchievements}/{counts.totalAchievements} badges
          </p>
        </motion.div>
      </div>

      {/* Quick Actions */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {quickActions.map((q) => {
          const Icon = q.icon;
          return (
            <Link
              key={q.to}
              to={q.to}
              className="glass-card rounded-2xl p-4 flex items-center gap-3.5 hover:-translate-y-0.5 transition group"
            >
              <div
                className={`w-11 h-11 rounded-xl bg-gradient-to-br ${q.color} text-white flex items-center justify-center shrink-0 shadow-sm`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="font-bold text-sm text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                  {q.label}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{q.sub}</p>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Progress & Daily Challenges */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-card rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-indigo-500" />
                Curriculum Milestones
              </h2>
              <Link to="/levels" className="text-xs font-bold text-indigo-600 hover:underline">
                View Levels →
              </Link>
            </div>
            <div className="space-y-4">
              <AnimatedProgressBar
                value={user.xp}
                max={nextXpGoal}
                label={`Next Level Milestone (${user.xp} / ${nextXpGoal} XP)`}
              />
              <AnimatedProgressBar
                value={counts.completedLessons}
                max={counts.totalLessons}
                colorClass="from-sky-500 to-indigo-500"
                label={`Lessons Completed (${counts.completedLessons} / ${counts.totalLessons})`}
              />
              <AnimatedProgressBar
                value={counts.wordsMastered}
                max={counts.totalVocab}
                colorClass="from-violet-500 to-fuchsia-500"
                label={`Vocabulary Mastered (${counts.wordsMastered} / ${counts.totalVocab})`}
              />
            </div>
          </div>

          <div className="glass-card rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white">
                Recent Quiz Performance
              </h2>
              <Link to="/adaptive" className="text-xs font-bold text-indigo-600 hover:underline">
                Adaptive Insights →
              </Link>
            </div>
            {chartData.length === 0 ? (
              <p className="text-sm text-slate-500 py-8 text-center">
                Complete your first quiz to see score trends here!
              </p>
            ) : (
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" opacity={0.3} />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="score" fill="#6366f1" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>

        <div className="glass-card rounded-2xl p-6 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white flex items-center gap-2">
              <Target className="w-5 h-5 text-violet-500" />
              Today&apos;s Challenges
            </h2>
            <Link to="/challenges" className="text-xs font-bold text-indigo-600 hover:underline">
              All →
            </Link>
          </div>
          <div className="space-y-3 flex-1">
            {dailyChallenges.map((ch) => (
              <div
                key={ch._id}
                className="p-3.5 rounded-xl bg-slate-50/90 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700/70"
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <p className="text-sm font-bold text-slate-900 dark:text-white">{ch.title}</p>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                      ch.completed
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                        : 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300'
                    }`}
                  >
                    {ch.progress}/{ch.targetCount}
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">
                  {ch.description}
                </p>
                <div className="flex items-center gap-3 text-[11px] font-bold text-amber-600 dark:text-amber-400">
                  <span>+{ch.xpReward} XP</span>
                  <span>+{ch.coinReward} Coins</span>
                </div>
              </div>
            ))}
          </div>

          <Link
            to="/achievements"
            className="mt-4 w-full py-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-sm font-bold flex items-center justify-center gap-2 hover:bg-indigo-100 transition"
          >
            <Award className="w-4 h-4" />
            View {counts.unlockedAchievements} Unlocked Badges
          </Link>
        </div>
      </div>
    </div>
  );
}
