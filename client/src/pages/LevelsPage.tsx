import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { CheckCircle2, Clock, Compass, Crown, GraduationCap, Sparkles } from 'lucide-react';
import { api } from '../services/api';
import { AnimatedProgressBar, EmptyState, ErrorState, LoadingState } from '../components/common/StateViews';
import type { LearningLevel, Lesson, LevelInfo } from '../types';

export function LevelsPage() {
  const [selectedLevel, setSelectedLevel] = useState<'All' | LearningLevel>('All');

  const levelsQuery = useQuery<{ levels: LevelInfo[] }>({
    queryKey: ['levels'],
    queryFn: async () => (await api.get('/learning/levels')).data,
  });

  const lessonsQuery = useQuery<{ lessons: Lesson[] }>({
    queryKey: ['lessons', selectedLevel],
    queryFn: async () => {
      const params = selectedLevel !== 'All' ? { level: selectedLevel } : {};
      return (await api.get('/learning/lessons', { params })).data;
    },
  });

  if (levelsQuery.isLoading || lessonsQuery.isLoading) {
    return <LoadingState message="Loading levels and lessons..." />;
  }

  if (levelsQuery.isError || lessonsQuery.isError) {
    return (
      <ErrorState
        message="Unable to load levels and lessons."
        onRetry={() => {
          void levelsQuery.refetch();
          void lessonsQuery.refetch();
        }}
      />
    );
  }

  const levels = levelsQuery.data?.levels || [];
  const lessons = lessonsQuery.data?.lessons || [];

  const iconForLevel = (key: LearningLevel) => {
    if (key === 'Beginner') return Compass;
    if (key === 'Intermediate') return Sparkles;
    return Crown;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-slate-900 dark:text-white">
          Learning Levels &amp; Guided Lessons
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Progress from Beginner Explorer to Advanced Wordsmith with structured lessons.
        </p>
      </div>

      {/* 3 Level Cards */}
      <div className="grid md:grid-cols-3 gap-5">
        {levels.map((lvl) => {
          const Icon = iconForLevel(lvl.key);
          const isSelected = selectedLevel === lvl.key;
          return (
            <button
              key={lvl._id}
              type="button"
              onClick={() => setSelectedLevel(isSelected ? 'All' : lvl.key)}
              className={`text-left rounded-2xl p-6 transition border ${
                isSelected
                  ? 'ring-2 ring-indigo-500 glass-card'
                  : 'glass-card hover:-translate-y-0.5'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <div
                  className={`w-11 h-11 rounded-xl bg-gradient-to-br ${lvl.colorGradient} text-white flex items-center justify-center shadow-md`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
                  {lvl.minXpRequired}+ XP
                </span>
              </div>
              <h2 className="text-lg font-display font-extrabold text-slate-900 dark:text-white mb-1">
                {lvl.title}
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 mb-4 line-clamp-2">
                {lvl.description}
              </p>
              <AnimatedProgressBar
                value={lvl.completedLessonsCount || 0}
                max={lvl.totalLessons || 1}
                label={`${lvl.completedLessonsCount || 0}/${lvl.totalLessons || 0} lessons`}
              />
            </button>
          );
        })}
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((lvl) => (
          <button
            key={lvl}
            type="button"
            onClick={() => setSelectedLevel(lvl)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
              selectedLevel === lvl
                ? 'gradient-primary text-white shadow-sm'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-indigo-50 dark:hover:bg-slate-800'
            }`}
          >
            {lvl}
          </button>
        ))}
      </div>

      {/* Lessons List */}
      {lessons.length === 0 ? (
        <EmptyState title="No lessons match this filter" />
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {lessons.map((lesson) => (
            <div key={lesson._id} className="glass-card rounded-2xl p-5 flex flex-col">
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
                  {lesson.level} • {lesson.topic}
                </span>
                {lesson.completed && (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="w-4 h-4" />
                    Done
                  </span>
                )}
              </div>

              <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1.5">
                {lesson.title}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mb-4 flex-1">
                {lesson.description}
              </p>

              <div className="flex items-center justify-between text-xs text-slate-500 mb-4">
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {lesson.estimatedMinutes} min
                </span>
                <span className="font-bold text-indigo-600 dark:text-indigo-400">
                  +{lesson.xpReward} XP • +{lesson.coinReward} Coins
                </span>
              </div>

              <Link
                to={`/lessons/${lesson.slug}`}
                className="w-full py-2.5 rounded-xl gradient-primary text-white text-xs font-bold text-center hover:opacity-95 transition flex items-center justify-center gap-2"
              >
                <GraduationCap className="w-4 h-4" />
                {lesson.completed ? 'Review Lesson' : 'Start Lesson'}
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
