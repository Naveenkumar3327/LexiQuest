import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, CheckCircle2, RotateCcw, Sparkles, XCircle } from 'lucide-react';
import { api } from '../services/api';
import { useAuthStore } from '../store/authStore';
import { AnimatedProgressBar, ErrorState, LoadingState } from '../components/common/StateViews';
import { SafeImage } from '../components/common/SafeImage';
import { playSound } from '../utils/sound';
import type { Quiz } from '../types';

interface QuizSubmitResult {
  score: number;
  correctCount: number;
  totalQuestions: number;
  passed: boolean;
  reward: { awarded: boolean; xp: number; coins: number };
  rewardMessage: string;
  adaptiveDecision: {
    previousDifficulty: string;
    nextDifficulty: string;
    action: string;
    message: string;
  };
  evaluatedAnswers: Array<{
    questionIndex: number;
    questionText: string;
    selectedAnswer: string;
    correctAnswer: string;
    explanation: string;
    isCorrect: boolean;
  }>;
}

export function QuizPlayerPage() {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const setUser = useAuthStore((s) => s.setUser);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [result, setResult] = useState<QuizSubmitResult | null>(null);

  const { data, isLoading, isError, refetch } = useQuery<{ quiz: Quiz }>({
    queryKey: ['quiz', id],
    queryFn: async () => (await api.get(`/quizzes/${id}`)).data,
  });

  useEffect(() => {
    if (result) return;
    const timer = setInterval(() => setElapsedSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [result]);

  const submitMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        answers: Object.entries(answers).map(([qIdx, selectedAnswer]) => ({
          questionIndex: Number(qIdx),
          selectedAnswer,
        })),
        timeTakenSeconds: elapsedSeconds,
      };
      return (await api.post(`/quizzes/${id}/submit`, payload)).data;
    },
    onSuccess: (res) => {
      if (res.user) setUser(res.user);
      setResult(res);
      if (res.passed) {
        playSound('success');
      }
      void queryClient.invalidateQueries({ queryKey: ['quizzes'] });
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      void queryClient.invalidateQueries({ queryKey: ['adaptive'] });
    },
  });

  if (isLoading) return <LoadingState message="Loading quiz questions..." />;
  if (isError || !data?.quiz) {
    return <ErrorState message="Quiz could not be loaded." onRetry={() => void refetch()} />;
  }

  const quiz = data.quiz;
  const total = quiz.questions.length;
  const currentQuestion = quiz.questions[currentIndex];
  const allAnswered = Object.keys(answers).length === total;

  const resetQuiz = () => {
    setAnswers({});
    setCurrentIndex(0);
    setElapsedSeconds(0);
    setResult(null);
  };

  if (result) {
    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="glass-card rounded-3xl p-6 sm:p-8 text-center">
          <div className="w-16 h-16 rounded-2xl gradient-primary text-white flex items-center justify-center mx-auto mb-4 shadow-glow text-2xl font-extrabold">
            {result.score}%
          </div>
          <h1 className="text-2xl font-display font-extrabold text-slate-900 dark:text-white mb-1">
            {result.passed ? 'Quiz Completed!' : 'Keep Practicing!'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mb-4">
            You answered {result.correctCount} out of {result.totalQuestions} questions correctly in{' '}
            {elapsedSeconds}s.
          </p>

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-xs font-bold mb-5">
            <Sparkles className="w-4 h-4" />
            {result.rewardMessage}
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 text-left mb-6">
            <p className="text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400 mb-1">
              Adaptive Learning Update
            </p>
            <p className="text-sm font-medium text-slate-800 dark:text-slate-100">
              {result.adaptiveDecision.message}
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={resetQuiz}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm font-bold"
            >
              <RotateCcw className="w-4 h-4" />
              Retry Quiz
            </button>
            <Link
              to="/quizzes"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl gradient-primary text-white text-sm font-bold"
            >
              Browse All Quizzes
            </Link>
          </div>
        </div>

        {/* Question Review */}
        <div className="space-y-3">
          {result.evaluatedAnswers.map((item) => (
            <div key={item.questionIndex} className="glass-card rounded-2xl p-5">
              <div className="flex items-start gap-3">
                {item.isCorrect ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                )}
                <div className="space-y-1 text-sm">
                  <p className="font-bold text-slate-900 dark:text-white">{item.questionText}</p>
                  <p className="text-xs text-slate-500">
                    Your answer:{' '}
                    <span
                      className={
                        item.isCorrect ? 'font-bold text-emerald-600' : 'font-bold text-rose-600'
                      }
                    >
                      {item.selectedAnswer || '(skipped)'}
                    </span>{' '}
                    • Correct answer:{' '}
                    <span className="font-bold text-emerald-600">{item.correctAnswer}</span>
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300">{item.explanation}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <Link
          to="/quizzes"
          className="inline-flex items-center gap-2 text-sm font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          All Quizzes
        </Link>
        <span className="text-xs font-bold text-slate-500">Time: {elapsedSeconds}s</span>
      </div>

      <div className="glass-card rounded-3xl p-6 sm:p-8 space-y-6">
        <div>
          <div className="flex items-center justify-between text-xs font-bold text-indigo-600 dark:text-indigo-400 mb-2">
            <span>
              {quiz.title} • {quiz.level}
            </span>
            <span>
              Question {currentIndex + 1} of {total}
            </span>
          </div>
          <AnimatedProgressBar value={currentIndex + 1} max={total} />
        </div>

        {currentQuestion.imageUrl && (
          <div className="flex justify-center">
            <SafeImage
              src={currentQuestion.imageUrl}
              alt="Question visual clue"
              className="w-64 h-44 rounded-2xl object-cover shadow-md"
            />
          </div>
        )}

        <h2 className="text-xl font-display font-bold text-slate-900 dark:text-white">
          {currentQuestion.questionText}
        </h2>

        <div className="grid gap-3">
          {currentQuestion.options.map((option) => {
            const selected = answers[currentIndex] === option;
            return (
              <button
                key={option}
                type="button"
                onClick={() => setAnswers((prev) => ({ ...prev, [currentIndex]: option }))}
                className={`p-4 rounded-2xl text-left text-sm font-semibold border transition ${
                  selected
                    ? 'gradient-primary text-white border-transparent shadow-md'
                    : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-indigo-400'
                }`}
              >
                {option}
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between pt-2">
          <button
            type="button"
            disabled={currentIndex === 0}
            onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
            className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm font-bold disabled:opacity-40"
          >
            Previous
          </button>

          {currentIndex < total - 1 ? (
            <button
              type="button"
              onClick={() => setCurrentIndex((i) => Math.min(total - 1, i + 1))}
              className="px-6 py-2.5 rounded-xl gradient-primary text-white text-sm font-bold"
            >
              Next Question
            </button>
          ) : (
            <button
              type="button"
              disabled={!allAnswered || submitMutation.isPending}
              onClick={() => submitMutation.mutate()}
              className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold disabled:opacity-50"
            >
              {submitMutation.isPending ? 'Grading...' : 'Submit Quiz'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
