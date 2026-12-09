import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { CheckCircle2, Compass, Gem, HelpCircle, Lock, Sparkles, X } from 'lucide-react';
import { api } from '../services/api';
import { useAuthStore } from '../store/authStore';
import { ErrorState, LoadingState } from '../components/common/StateViews';
import { playSound } from '../utils/sound';
import type { TreasureStage } from '../types';

export function TreasureHuntPage() {
  const [activeStage, setActiveStage] = useState<TreasureStage | null>(null);
  const [selectedOption, setSelectedOption] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [resultBanner, setResultBanner] = useState<{
    correct: boolean;
    message: string;
  } | null>(null);

  const queryClient = useQueryClient();
  const setUser = useAuthStore((s) => s.setUser);

  const { data, isLoading, isError, refetch } = useQuery<{
    currentStageNumber: number;
    completedCount: number;
    stages: TreasureStage[];
  }>({
    queryKey: ['treasure-stages'],
    queryFn: async () => (await api.get('/treasure-hunt')).data,
  });

  const submitMutation = useMutation({
    mutationFn: async ({ stageNumber, answer }: { stageNumber: number; answer: string }) =>
      (await api.post(`/treasure-hunt/${stageNumber}/submit`, { answer })).data,
    onSuccess: (res) => {
      if (res.user) setUser(res.user);
      setResultBanner({ correct: Boolean(res.correct), message: res.message });
      if (res.correct) {
        playSound('level-up');
        void queryClient.invalidateQueries({ queryKey: ['treasure-stages'] });
        void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      }
    },
  });

  if (isLoading) return <LoadingState message="Charting the Treasure Hunt island..." />;
  if (isError || !data) {
    return (
      <ErrorState
        message="Unable to load Treasure Hunt stages."
        onRetry={() => void refetch()}
      />
    );
  }

  const stages = data.stages || [];

  const openStage = (stage: TreasureStage) => {
    if (!stage.unlocked) return;
    setActiveStage(stage);
    setSelectedOption('');
    setShowHint(false);
    setResultBanner(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-slate-900 dark:text-white">
            Treasure Hunt Adventure
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Solve English riddles, word scrambles, and clues across 10 island stages!
          </p>
        </div>
        <div className="glass-card rounded-2xl px-4 py-2.5 flex items-center gap-3 text-sm font-bold">
          <Gem className="w-5 h-5 text-violet-500" />
          <span>
            {data.completedCount} / {stages.length} Treasures Found
          </span>
        </div>
      </div>

      {/* Interactive SVG Map */}
      <div className="glass-card rounded-3xl p-4 sm:p-6 overflow-hidden">
        <div className="relative w-full h-[420px] sm:h-[480px] rounded-2xl bg-gradient-to-br from-sky-100 via-indigo-50 to-emerald-50 dark:from-slate-900 dark:via-indigo-950/60 dark:to-slate-900 border border-indigo-200/70 dark:border-slate-800 overflow-hidden">
          {/* Decorative island path */}
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full pointer-events-none"
          >
            <polyline
              fill="none"
              stroke="rgba(99, 102, 241, 0.35)"
              strokeWidth="1.2"
              strokeDasharray="2 2"
              points={stages.map((s) => `${s.mapPosition.x},${s.mapPosition.y}`).join(' ')}
            />
          </svg>

          {stages.map((stage) => {
            const isCompleted = stage.completed;
            const isUnlocked = stage.unlocked;
            return (
              <motion.button
                key={stage._id}
                type="button"
                disabled={!isUnlocked}
                onClick={() => openStage(stage)}
                whileHover={isUnlocked ? { scale: 1.1 } : undefined}
                style={{
                  left: `${stage.mapPosition.x}%`,
                  top: `${stage.mapPosition.y}%`,
                }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center group ${
                  isUnlocked ? 'cursor-pointer' : 'cursor-not-allowed opacity-60'
                }`}
              >
                <div
                  className={`w-11 h-11 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center font-extrabold text-sm shadow-lg border-2 transition ${
                    isCompleted
                      ? 'bg-emerald-500 border-white text-white'
                      : isUnlocked
                      ? 'gradient-primary border-white text-white ring-4 ring-indigo-300/50'
                      : 'bg-slate-300 dark:bg-slate-700 border-slate-400 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {isCompleted ? (
                    <CheckCircle2 className="w-5 h-5" />
                  ) : isUnlocked ? (
                    stage.stageNumber
                  ) : (
                    <Lock className="w-4 h-4" />
                  )}
                </div>
                <span className="mt-1 px-2 py-0.5 rounded-lg bg-white/90 dark:bg-slate-900/90 text-[10px] font-bold text-slate-800 dark:text-slate-100 shadow-sm whitespace-nowrap">
                  {stage.stageNumber}. {stage.title}
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Stage List Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {stages.map((stage) => (
          <button
            key={stage._id}
            type="button"
            disabled={!stage.unlocked}
            onClick={() => openStage(stage)}
            className={`p-3.5 rounded-2xl text-left border transition ${
              stage.completed
                ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800'
                : stage.unlocked
                ? 'glass-card hover:border-indigo-400'
                : 'bg-slate-100/70 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 opacity-60'
            }`}
          >
            <div className="flex items-center justify-between text-xs font-bold mb-1">
              <span className="text-indigo-600 dark:text-indigo-400">
                Stage {stage.stageNumber}
              </span>
              <span>{stage.completed ? '✅' : stage.unlocked ? '🧭' : '🔒'}</span>
            </div>
            <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
              {stage.title}
            </p>
            <p className="text-[11px] text-slate-500 truncate">{stage.treasureItemName}</p>
          </button>
        ))}
      </div>

      {/* Challenge Modal */}
      {activeStage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="w-full max-w-lg glass-card bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-7 shadow-2xl relative">
            <button
              type="button"
              onClick={() => setActiveStage(null)}
              className="absolute top-4 right-4 p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500"
              aria-label="Close stage challenge"
            >
              <X className="w-4 h-4" />
            </button>

            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 mb-3">
              <Compass className="w-3.5 h-3.5" />
              Stage {activeStage.stageNumber} • {activeStage.theme}
            </span>

            <h2 className="text-xl font-display font-extrabold text-slate-900 dark:text-white mb-1">
              {activeStage.title}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              {activeStage.description}
            </p>

            <div className="p-4 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900 mb-4">
              <p className="text-xs font-bold uppercase text-indigo-600 dark:text-indigo-400 mb-1">
                Clue ({activeStage.challengeType.replace('_', ' ')})
              </p>
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                {activeStage.question}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5 mb-4">
              {activeStage.options.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setSelectedOption(opt)}
                  className={`p-3 rounded-xl text-sm font-bold border text-left transition ${
                    selectedOption === opt
                      ? 'gradient-primary text-white border-transparent shadow-md'
                      : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-indigo-400'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between mb-4">
              <button
                type="button"
                onClick={() => setShowHint((h) => !h)}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-600 dark:text-amber-400 hover:underline"
              >
                <HelpCircle className="w-4 h-4" />
                {showHint ? 'Hide Hint' : 'Need a Hint?'}
              </button>
              <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                Reward: +{activeStage.xpReward} XP • +{activeStage.coinReward} Coins
              </span>
            </div>

            {showHint && (
              <p className="text-xs bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-200 p-3 rounded-xl mb-4">
                Hint: {activeStage.hint}
              </p>
            )}

            {resultBanner && (
              <div
                className={`p-3.5 rounded-xl text-xs font-bold mb-4 flex items-center gap-2 ${
                  resultBanner.correct
                    ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200'
                    : 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-200'
                }`}
              >
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>{resultBanner.message}</span>
              </div>
            )}

            <button
              type="button"
              disabled={!selectedOption || submitMutation.isPending}
              onClick={() =>
                submitMutation.mutate({
                  stageNumber: activeStage.stageNumber,
                  answer: selectedOption,
                })
              }
              className="w-full py-3 rounded-xl gradient-primary text-white text-sm font-bold shadow-md hover:opacity-95 disabled:opacity-50"
            >
              {submitMutation.isPending ? 'Checking Clue...' : 'Unlock Treasure'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
