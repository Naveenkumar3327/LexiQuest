import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, CheckCircle2, Lightbulb, Sparkles, Volume2 } from 'lucide-react';
import { api } from '../services/api';
import { useAuthStore } from '../store/authStore';
import { ErrorState, LoadingState } from '../components/common/StateViews';
import { SafeImage } from '../components/common/SafeImage';
import { playSound, speakText } from '../utils/sound';
import type { Lesson } from '../types';

export function LessonDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const queryClient = useQueryClient();
  const setUser = useAuthStore((s) => s.setUser);
  const [feedback, setFeedback] = useState<string | null>(null);

  const { data, isLoading, isError, refetch } = useQuery<{ lesson: Lesson }>({
    queryKey: ['lesson', slug],
    queryFn: async () => (await api.get(`/learning/lessons/${slug}`)).data,
  });

  const completeMutation = useMutation({
    mutationFn: async (lessonId: string) =>
      (await api.post(`/learning/lessons/${lessonId}/complete`)).data,
    onSuccess: (res) => {
      if (res.user) setUser(res.user);
      if (res.reward?.awarded) {
        playSound('level-up');
      } else {
        playSound('click');
      }
      setFeedback(res.message);
      void queryClient.invalidateQueries({ queryKey: ['lesson', slug] });
      void queryClient.invalidateQueries({ queryKey: ['lessons'] });
      void queryClient.invalidateQueries({ queryKey: ['levels'] });
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });

  if (isLoading) return <LoadingState message="Opening lesson..." />;
  if (isError || !data?.lesson) {
    return <ErrorState message="Lesson not found." onRetry={() => void refetch()} />;
  }

  const lesson = data.lesson;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <Link
        to="/levels"
        className="inline-flex items-center gap-2 text-sm font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Levels &amp; Lessons
      </Link>

      <div className="glass-card rounded-3xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
            {lesson.level} • {lesson.topic}
          </span>
          <span className="text-xs font-bold text-amber-600 dark:text-amber-400">
            Reward: +{lesson.xpReward} XP • +{lesson.coinReward} Coins
          </span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-slate-900 dark:text-white mb-2">
          {lesson.title}
        </h1>
        <p className="text-slate-600 dark:text-slate-300 mb-6">{lesson.description}</p>

        {/* Lesson Sections */}
        <div className="space-y-5">
          {lesson.sections.map((sec, idx) => (
            <div
              key={idx}
              className="p-5 rounded-2xl bg-slate-50/90 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700/70"
            >
              <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                {sec.heading}
              </h2>
              <p className="text-sm text-slate-700 dark:text-slate-300 mb-4 leading-relaxed">
                {sec.content}
              </p>
              <div className="space-y-2 mb-3">
                {sec.examples.map((ex, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-indigo-100 dark:border-slate-700"
                  >
                    <span className="text-sm font-medium text-slate-800 dark:text-slate-100">
                      “{ex}”
                    </span>
                    <button
                      type="button"
                      onClick={() => speakText(ex)}
                      className="p-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 shrink-0"
                      aria-label={`Listen to example ${i + 1}`}
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
              {sec.tip && (
                <div className="flex items-start gap-2 text-xs text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/50 rounded-xl p-3">
                  <Lightbulb className="w-4 h-4 shrink-0 mt-0.5 text-amber-500" />
                  <span>{sec.tip}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Key Vocabulary */}
      {lesson.vocabularyWords?.length > 0 && (
        <div className="glass-card rounded-3xl p-6">
          <h2 className="text-lg font-display font-bold text-slate-900 dark:text-white mb-4">
            Key Vocabulary in This Lesson
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {lesson.vocabularyWords.map((v) => (
              <div
                key={v._id}
                className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700"
              >
                <SafeImage
                  src={v.imageUrl}
                  alt={v.word}
                  className="w-16 h-16 rounded-xl object-cover shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-bold text-slate-900 dark:text-white">{v.word}</p>
                    <button
                      type="button"
                      onClick={() => speakText(`${v.word}. ${v.exampleSentence}`)}
                      className="p-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400"
                      aria-label={`Listen to ${v.word}`}
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-xs text-slate-500">{v.phonetic}</p>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 line-clamp-2">
                    {v.meaning}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Complete Lesson Action */}
      <div className="glass-card rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-violet-500" />
            Ready to Finish This Lesson?
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {feedback ||
              (lesson.completed
                ? 'You have already completed this lesson and claimed its reward.'
                : `Earn +${lesson.xpReward} XP and +${lesson.coinReward} Coins on completion.`)}
          </p>
        </div>

        <button
          type="button"
          disabled={completeMutation.isPending}
          onClick={() => completeMutation.mutate(lesson._id)}
          className="px-6 py-3 rounded-xl gradient-primary text-white text-sm font-bold shadow-md hover:opacity-95 transition flex items-center gap-2 disabled:opacity-60"
        >
          <CheckCircle2 className="w-4 h-4" />
          {completeMutation.isPending
            ? 'Saving...'
            : lesson.completed
            ? 'Mark Reviewed'
            : 'Complete Lesson'}
        </button>
      </div>
    </div>
  );
}
