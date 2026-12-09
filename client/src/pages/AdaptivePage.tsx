import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { AlertTriangle, CheckCircle2, Compass, GraduationCap, Sparkles } from 'lucide-react';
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
import { ErrorState, LoadingState } from '../components/common/StateViews';
import type { AdaptiveSummary, Lesson, Quiz } from '../types';

interface AdaptiveResponse {
  adaptive: AdaptiveSummary;
  recommendations: {
    lessons: Lesson[];
    quizzes: Quiz[];
  };
}

export function AdaptivePage() {
  const { data, isLoading, isError, refetch } = useQuery<AdaptiveResponse>({
    queryKey: ['adaptive'],
    queryFn: async () => (await api.get('/learning/adaptive')).data,
  });

  if (isLoading) return <LoadingState message="Analyzing your learning performance..." />;
  if (isError || !data) {
    return (
      <ErrorState
        message="Unable to load adaptive learning summary."
        onRetry={() => void refetch()}
      />
    );
  }

  const { adaptive, recommendations } = data;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-slate-900 dark:text-white">
          Adaptive Learning Engine
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Deterministic rule-based recommendations tailored to your quiz scores and topic accuracy.
        </p>
      </div>

      {/* Status + Rules */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="rounded-2xl p-6 bg-gradient-to-br from-indigo-600 via-violet-600 to-sky-500 text-white shadow-glow">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-100 mb-2">
            <Sparkles className="w-4 h-4" />
            Current Adaptive Profile
          </div>
          <p className="text-3xl font-display font-extrabold capitalize mb-1">
            {adaptive.currentDifficulty} Difficulty
          </p>
          <p className="text-sm text-indigo-100 mb-5">
            Recommended Track: <strong>{adaptive.recommendedLevel}</strong>
          </p>
          <div className="grid grid-cols-3 gap-2 text-center bg-white/15 rounded-xl p-3">
            <div>
              <p className="text-lg font-extrabold">{adaptive.overallAccuracy}%</p>
              <p className="text-[11px] text-indigo-100">Accuracy</p>
            </div>
            <div>
              <p className="text-lg font-extrabold">{adaptive.totalCorrect}</p>
              <p className="text-[11px] text-indigo-100">Correct</p>
            </div>
            <div>
              <p className="text-lg font-extrabold">{adaptive.totalIncorrect}</p>
              <p className="text-[11px] text-indigo-100">Incorrect</p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 glass-card rounded-2xl p-6">
          <h2 className="text-base font-bold text-slate-900 dark:text-white mb-3">
            How Local Rule-Based Adaptation Works
          </h2>
          <div className="grid sm:grid-cols-3 gap-3 mb-5">
            {adaptive.rules.map((r) => (
              <div
                key={r.range}
                className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700"
              >
                <p className="text-sm font-extrabold text-indigo-600 dark:text-indigo-400">
                  {r.range}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{r.effect}</p>
              </div>
            ))}
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-900">
              <p className="text-xs font-bold uppercase text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5 mb-2">
                <CheckCircle2 className="w-4 h-4" />
                Strong Topics (≥ 80%)
              </p>
              {adaptive.strongTopics.length === 0 ? (
                <p className="text-xs text-slate-500">Complete quizzes to reveal strong topics.</p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {adaptive.strongTopics.map((t) => (
                    <span
                      key={t.topic}
                      className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200"
                    >
                      {t.topic} ({t.accuracy}%)
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="p-4 rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200/70 dark:border-amber-900">
              <p className="text-xs font-bold uppercase text-amber-700 dark:text-amber-300 flex items-center gap-1.5 mb-2">
                <AlertTriangle className="w-4 h-4" />
                Needs Revision (&lt; 65%)
              </p>
              {adaptive.weakTopics.length === 0 ? (
                <p className="text-xs text-slate-500">No weak topics detected yet!</p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {adaptive.weakTopics.map((t) => (
                    <span
                      key={t.topic}
                      className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200"
                    >
                      {t.topic} ({t.accuracy}%)
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Topic Accuracy Chart */}
      <div className="glass-card rounded-2xl p-6">
        <h2 className="text-lg font-display font-bold text-slate-900 dark:text-white mb-4">
          Topic Accuracy Breakdown
        </h2>
        {adaptive.topicPerformance.length === 0 ? (
          <p className="text-sm text-slate-500 py-8 text-center">
            Take a quiz to start tracking per-topic accuracy.
          </p>
        ) : (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={adaptive.topicPerformance}>
                <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" opacity={0.3} />
                <XAxis dataKey="topic" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="accuracy" name="Accuracy %" fill="#7c3aed" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Recommended Next Steps */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="glass-card rounded-2xl p-6">
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-4">
            <GraduationCap className="w-5 h-5 text-indigo-500" />
            Recommended Lessons ({adaptive.currentDifficulty})
          </h2>
          <div className="space-y-3">
            {recommendations.lessons.map((l) => (
              <Link
                key={l._id}
                to={`/lessons/${l.slug}`}
                className="block p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 hover:bg-indigo-50 dark:hover:bg-slate-800 transition"
              >
                <p className="font-bold text-sm text-slate-900 dark:text-white">{l.title}</p>
                <p className="text-xs text-slate-500 mt-0.5">
                  {l.level} • {l.topic} • +{l.xpReward} XP
                </p>
              </Link>
            ))}
          </div>
        </div>

        <div className="glass-card rounded-2xl p-6">
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-4">
            <Compass className="w-5 h-5 text-sky-500" />
            Recommended Quizzes ({adaptive.currentDifficulty})
          </h2>
          <div className="space-y-3">
            {recommendations.quizzes.map((q) => (
              <Link
                key={q._id}
                to={`/quizzes/${q._id}`}
                className="block p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 hover:bg-sky-50 dark:hover:bg-slate-800 transition"
              >
                <p className="font-bold text-sm text-slate-900 dark:text-white">{q.title}</p>
                <p className="text-xs text-slate-500 mt-0.5">
                  {q.level} • {q.topic} • +{q.xpReward} XP
                </p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
