import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { CheckCircle2, Clock, Compass, Play } from 'lucide-react';
import { api } from '../services/api';
import { EmptyState, ErrorState, LoadingState } from '../components/common/StateViews';
import type { Quiz } from '../types';

export function QuizzesPage() {
  const [level, setLevel] = useState('All');
  const [difficulty, setDifficulty] = useState('All');

  const { data, isLoading, isError, refetch } = useQuery<{ quizzes: Quiz[] }>({
    queryKey: ['quizzes', level, difficulty],
    queryFn: async () =>
      (await api.get('/quizzes', { params: { level, difficulty } })).data,
  });

  if (isLoading) return <LoadingState message="Loading quizzes..." />;
  if (isError || !data) {
    return <ErrorState message="Unable to load quizzes." onRetry={() => void refetch()} />;
  }

  const quizzes = data.quizzes || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-slate-900 dark:text-white">
          Interactive Quiz Engine
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Test vocabulary, picture recognition, and grammar to power your adaptive learning level.
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        <select
          value={level}
          onChange={(e) => setLevel(e.target.value)}
          aria-label="Filter quizzes by level"
          className="px-4 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm font-semibold"
        >
          <option value="All">All Levels</option>
          <option value="Beginner">Beginner</option>
          <option value="Intermediate">Intermediate</option>
          <option value="Advanced">Advanced</option>
        </select>

        <select
          value={difficulty}
          onChange={(e) => setDifficulty(e.target.value)}
          aria-label="Filter quizzes by difficulty"
          className="px-4 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm font-semibold"
        >
          <option value="All">All Difficulties</option>
          <option value="easy">Easy</option>
          <option value="medium">Medium</option>
          <option value="hard">Hard</option>
        </select>
      </div>

      {quizzes.length === 0 ? (
        <EmptyState title="No quizzes match your filters" />
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {quizzes.map((quiz) => (
            <div key={quiz._id} className="glass-card rounded-2xl p-5 flex flex-col">
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
                  {quiz.level} • {quiz.difficulty}
                </span>
                {quiz.bestScore !== null && quiz.bestScore !== undefined && (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="w-4 h-4" />
                    Best: {quiz.bestScore}%
                  </span>
                )}
              </div>

              <h2 className="text-base font-bold text-slate-900 dark:text-white mb-1">
                {quiz.title}
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 mb-4 flex-1">
                {quiz.description}
              </p>

              <div className="flex items-center justify-between text-xs text-slate-500 mb-4">
                <span className="inline-flex items-center gap-1">
                  <Compass className="w-3.5 h-3.5" />
                  {quiz.questions.length} Questions
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {Math.round(quiz.timeLimitSeconds / 60)}m
                </span>
                <span className="font-bold text-indigo-600 dark:text-indigo-400">
                  +{quiz.xpReward} XP
                </span>
              </div>

              <Link
                to={`/quizzes/${quiz._id}`}
                className="w-full py-2.5 rounded-xl gradient-primary text-white text-xs font-bold flex items-center justify-center gap-2 hover:opacity-95 transition"
              >
                <Play className="w-4 h-4" />
                {quiz.attempts ? 'Retake Quiz' : 'Start Quiz'}
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
