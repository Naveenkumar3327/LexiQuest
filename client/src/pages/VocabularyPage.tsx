import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, Search, Sparkles, Volume2 } from 'lucide-react';
import { api } from '../services/api';
import { useAuthStore } from '../store/authStore';
import { EmptyState, ErrorState, LoadingState } from '../components/common/StateViews';
import { SafeImage } from '../components/common/SafeImage';
import { playSound, speakText } from '../utils/sound';
import type { VocabularyWord } from '../types';

export function VocabularyPage() {
  const [category, setCategory] = useState('All');
  const [level, setLevel] = useState('All');
  const [search, setSearch] = useState('');
  const [toast, setToast] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const setUser = useAuthStore((s) => s.setUser);

  const { data, isLoading, isError, refetch } = useQuery<{
    categories: string[];
    total: number;
    vocabulary: VocabularyWord[];
  }>({
    queryKey: ['vocabulary', category, level, search],
    queryFn: async () =>
      (
        await api.get('/vocabulary', {
          params: { category, level, search },
        })
      ).data,
  });

  const masterMutation = useMutation({
    mutationFn: async (wordId: string) =>
      (await api.post(`/vocabulary/${wordId}/master`)).data,
    onSuccess: (res) => {
      if (res.user) setUser(res.user);
      if (res.reward?.awarded) {
        playSound('coin');
      } else {
        playSound('click');
      }
      setToast(res.message);
      setTimeout(() => setToast(null), 3500);
      void queryClient.invalidateQueries({ queryKey: ['vocabulary'] });
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });

  const categories = ['All', ...(data?.categories || [])];
  const words = data?.vocabulary || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-slate-900 dark:text-white">
            Picture-Based Vocabulary
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Explore 12 colorful categories, listen to pronunciation, and master every word.
          </p>
        </div>

        {toast && (
          <div className="px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold shadow-lg flex items-center gap-2">
            <Sparkles className="w-4 h-4" />
            {toast}
          </div>
        )}
      </div>

      {/* Filters */}
      <div className="glass-card rounded-2xl p-4 space-y-3">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search vocabulary words or meanings..."
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <select
            value={level}
            onChange={(e) => setLevel(e.target.value)}
            aria-label="Filter by level"
            className="px-3.5 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-semibold"
          >
            <option value="All">All Levels</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                category === cat
                  ? 'gradient-primary text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-indigo-100 dark:hover:bg-slate-700'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <LoadingState message="Loading picture vocabulary cards..." />
      ) : isError ? (
        <ErrorState message="Failed to load vocabulary cards." onRetry={() => void refetch()} />
      ) : words.length === 0 ? (
        <EmptyState
          title="No vocabulary words found"
          description="Try clearing your search query or selecting All categories."
        />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {words.map((item) => (
            <div
              key={item._id}
              className="glass-card rounded-2xl overflow-hidden flex flex-col hover:-translate-y-0.5 transition"
            >
              <div className="relative bg-slate-100 dark:bg-slate-800">
                <SafeImage
                  src={item.imageUrl}
                  alt={item.word}
                  className="w-full h-44 object-cover"
                />
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-bold bg-white/90 dark:bg-slate-900/90 text-indigo-700 dark:text-indigo-300 shadow-sm">
                  {item.category}
                </span>
                <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-[11px] font-bold bg-indigo-600 text-white shadow-sm">
                  {item.level}
                </span>
              </div>

              <div className="p-5 flex-1 flex flex-col">
                <div className="flex items-start justify-between gap-2 mb-1">
                  <div>
                    <h3 className="text-lg font-display font-extrabold text-slate-900 dark:text-white">
                      {item.word}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {item.partOfSpeech} • {item.phonetic}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => speakText(`${item.word}. ${item.exampleSentence}`)}
                    className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 transition"
                    aria-label={`Listen to ${item.word}`}
                    title="Listen"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>

                <p className="text-sm text-slate-700 dark:text-slate-300 mt-2 mb-2">
                  {item.meaning}
                </p>
                <p className="text-xs italic text-slate-500 dark:text-slate-400 mb-4 flex-1">
                  “{item.exampleSentence}”
                </p>

                <button
                  type="button"
                  disabled={masterMutation.isPending}
                  onClick={() => masterMutation.mutate(item._id)}
                  className={`w-full py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition ${
                    item.mastered
                      ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                      : 'gradient-primary text-white shadow-sm hover:opacity-95'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {item.mastered
                    ? 'Mastered (Practice Again)'
                    : `Mark Mastered (+${item.xpReward} XP)`}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
