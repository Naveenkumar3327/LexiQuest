import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  BarChart3,
  BookOpen,
  Compass,
  Map,
  Pencil,
  Plus,
  Save,
  ShieldCheck,
  Trash2,
  Users,
  X,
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
import { ErrorState, LoadingState } from '../components/common/StateViews';
import type { Quiz, TreasureStage, VocabularyWord } from '../types';

type AdminTab = 'analytics' | 'vocabulary' | 'quizzes' | 'treasure';
type EditKind = 'vocabulary' | 'quiz' | 'treasure';
interface EditTarget {
  kind: EditKind;
  id: string;
  heading: string;
  fields: Record<string, string>;
  questions?: Quiz['questions'];
}

const VOCAB_CATEGORIES = [
  'Animals',
  'Fruits',
  'Vegetables',
  'Colors',
  'Nature',
  'Household items',
  'Transportation',
  'Education',
  'Food',
  'Human body',
  'Emotions',
  'Daily activities',
];

export function AdminDashboardPage() {
  const [tab, setTab] = useState<AdminTab>('analytics');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [editTarget, setEditTarget] = useState<EditTarget | null>(null);
  const queryClient = useQueryClient();

  // New vocabulary form state
  const [newWord, setNewWord] = useState({
    word: '',
    category: 'Animals',
    level: 'Beginner',
    difficulty: 'easy',
    partOfSpeech: 'noun',
    phonetic: '',
    meaning: '',
    exampleSentence: '',
    imageUrl: '/images/vocab/default.svg',
    xpReward: 15,
    coinReward: 8,
  });

  // New quiz form state
  const [newQuiz, setNewQuiz] = useState({
    title: '',
    description: '',
    level: 'Beginner',
    topic: 'Everyday Nouns',
    difficulty: 'easy',
    questionText: '',
    option1: '',
    option2: '',
    option3: '',
    option4: '',
    correctAnswer: '',
    explanation: '',
  });

  // New treasure stage form state
  const [newStage, setNewStage] = useState({
    stageNumber: 11,
    title: '',
    theme: '',
    description: '',
    level: 'Intermediate',
    clueText: '',
    question: '',
    option1: '',
    option2: '',
    option3: '',
    correctAnswer: '',
    hint: '',
    treasureItemName: '',
  });
  const quizOptions = [newQuiz.option1, newQuiz.option2, newQuiz.option3, newQuiz.option4]
    .map((option) => option.trim())
    .filter(Boolean);
  const stageOptions = [newStage.option1, newStage.option2, newStage.option3]
    .map((option) => option.trim())
    .filter(Boolean);

  const analyticsQuery = useQuery({
    queryKey: ['admin-analytics'],
    queryFn: async () => (await api.get('/admin/analytics')).data,
  });

  const studentsQuery = useQuery({
    queryKey: ['admin-students'],
    queryFn: async () => (await api.get('/admin/students')).data,
  });

  const vocabQuery = useQuery<{ vocabulary: VocabularyWord[] }>({
    queryKey: ['admin-vocab'],
    queryFn: async () => (await api.get('/vocabulary')).data,
    enabled: tab === 'vocabulary',
  });

  const quizzesQuery = useQuery<{ quizzes: Quiz[] }>({
    queryKey: ['admin-quizzes'],
    queryFn: async () => (await api.get('/quizzes')).data,
    enabled: tab === 'quizzes',
  });

  const treasureQuery = useQuery<{ stages: TreasureStage[] }>({
    queryKey: ['admin-treasure'],
    queryFn: async () => (await api.get('/treasure-hunt')).data,
    enabled: tab === 'treasure',
  });

  const showToast = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 3500);
  };
  const showMutationError = (error: unknown) => {
    const message = (error as { response?: { data?: { message?: string } } })?.response?.data?.message;
    showToast(message || 'That change could not be saved. Check the fields and try again.');
  };

  const createVocabMutation = useMutation({
    mutationFn: async () => (await api.post('/admin/vocabulary', newWord)).data,
    onSuccess: () => {
      showToast('Vocabulary word created in MongoDB!');
      setNewWord({ ...newWord, word: '', phonetic: '', meaning: '', exampleSentence: '' });
      void queryClient.invalidateQueries({ queryKey: ['admin-vocab'] });
      void queryClient.invalidateQueries({ queryKey: ['admin-analytics'] });
    },
    onError: showMutationError,
  });

  const deleteVocabMutation = useMutation({
    mutationFn: async (id: string) => (await api.delete(`/admin/vocabulary/${id}`)).data,
    onSuccess: () => {
      showToast('Vocabulary word deleted.');
      void queryClient.invalidateQueries({ queryKey: ['admin-vocab'] });
      void queryClient.invalidateQueries({ queryKey: ['admin-analytics'] });
    },
    onError: showMutationError,
  });

  const createQuizMutation = useMutation({
    mutationFn: async () =>
      (
        await api.post('/admin/quizzes', {
          title: newQuiz.title,
          description: newQuiz.description,
          level: newQuiz.level,
          topic: newQuiz.topic,
          difficulty: newQuiz.difficulty,
          questions: [
            {
              questionText: newQuiz.questionText,
              type: 'multiple_choice',
              options: quizOptions,
              correctAnswer: newQuiz.correctAnswer,
              explanation: newQuiz.explanation,
            },
          ],
        })
      ).data,
    onSuccess: () => {
      showToast('Quiz created in MongoDB!');
      setNewQuiz({
        ...newQuiz,
        title: '',
        description: '',
        questionText: '',
        option1: '',
        option2: '',
        option3: '',
        option4: '',
        correctAnswer: '',
        explanation: '',
      });
      void queryClient.invalidateQueries({ queryKey: ['admin-quizzes'] });
      void queryClient.invalidateQueries({ queryKey: ['admin-analytics'] });
    },
    onError: showMutationError,
  });

  const deleteQuizMutation = useMutation({
    mutationFn: async (id: string) => (await api.delete(`/admin/quizzes/${id}`)).data,
    onSuccess: () => {
      showToast('Quiz deleted.');
      void queryClient.invalidateQueries({ queryKey: ['admin-quizzes'] });
      void queryClient.invalidateQueries({ queryKey: ['admin-analytics'] });
    },
    onError: showMutationError,
  });

  const createStageMutation = useMutation({
    mutationFn: async () =>
      (
        await api.post('/admin/treasure-stages', {
          stageNumber: Number(newStage.stageNumber),
          title: newStage.title,
          theme: newStage.theme,
          description: newStage.description,
          level: newStage.level,
          clueText: newStage.clueText,
          question: newStage.question,
          options: stageOptions,
          correctAnswer: newStage.correctAnswer,
          hint: newStage.hint,
          treasureItemName: newStage.treasureItemName,
        })
      ).data,
    onSuccess: () => {
      showToast('Treasure stage created!');
      setNewStage({
        ...newStage,
        stageNumber: newStage.stageNumber + 1,
        title: '',
        theme: '',
        description: '',
        clueText: '',
        question: '',
        option1: '',
        option2: '',
        option3: '',
        correctAnswer: '',
        hint: '',
        treasureItemName: '',
      });
      void queryClient.invalidateQueries({ queryKey: ['admin-treasure'] });
      void queryClient.invalidateQueries({ queryKey: ['admin-analytics'] });
    },
    onError: showMutationError,
  });

  const deleteStageMutation = useMutation({
    mutationFn: async (id: string) => (await api.delete(`/admin/treasure-stages/${id}`)).data,
    onSuccess: () => {
      showToast('Treasure stage deleted.');
      void queryClient.invalidateQueries({ queryKey: ['admin-treasure'] });
      void queryClient.invalidateQueries({ queryKey: ['admin-analytics'] });
    },
    onError: showMutationError,
  });

  const updateContentMutation = useMutation({
    mutationFn: async (target: EditTarget) => {
      const endpoint = target.kind === 'vocabulary'
        ? `/admin/vocabulary/${target.id}`
        : target.kind === 'quiz'
          ? `/admin/quizzes/${target.id}`
          : `/admin/treasure-stages/${target.id}`;
      let payload: Record<string, unknown> = { ...target.fields };
      if (target.kind === 'quiz') {
        const { questionText, answerOptions, correctAnswer, explanation, ...quizFields } = target.fields;
        payload = {
          ...quizFields,
          questions: [
            {
              ...(target.questions?.[0] || { type: 'multiple_choice', imageUrl: undefined }),
              questionText,
              options: (answerOptions || '').split('|').map((option) => option.trim()).filter(Boolean),
              correctAnswer,
              explanation,
            },
            ...(target.questions?.slice(1) || []),
          ],
        };
      } else if (target.kind === 'treasure') {
        payload.options = (target.fields.options || '').split('|').map((option) => option.trim()).filter(Boolean);
      }
      return (await api.put(endpoint, payload)).data;
    },
    onSuccess: () => {
      showToast('Changes saved.');
      setEditTarget(null);
      void queryClient.invalidateQueries({ queryKey: ['admin-vocab'] });
      void queryClient.invalidateQueries({ queryKey: ['admin-quizzes'] });
      void queryClient.invalidateQueries({ queryKey: ['admin-treasure'] });
      void queryClient.invalidateQueries({ queryKey: ['admin-analytics'] });
    },
    onError: showMutationError,
  });

  if (analyticsQuery.isLoading) return <LoadingState message="Loading Admin Studio..." />;
  if (analyticsQuery.isError) {
    return (
      <ErrorState
        message="Unable to load admin analytics. Ensure you are signed in as an admin."
        onRetry={() => void analyticsQuery.refetch()}
      />
    );
  }

  const overview = analyticsQuery.data?.overview || {};
  const vocabByCategory = analyticsQuery.data?.vocabByCategory || [];
  const students = studentsQuery.data?.students || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-slate-900  flex items-center gap-2.5">
            <ShieldCheck className="w-7 h-7 text-indigo-600" />
            Admin Curriculum &amp; Analytics Studio
          </h1>
          <p className="text-sm text-slate-500 ">
            Manage vocabulary, quizzes, treasure stages, and monitor student learning metrics.
          </p>
        </div>

        {feedback && (
          <div className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold shadow-md">
            {feedback}
          </div>
        )}
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { key: 'analytics', label: 'Reports & Analytics', icon: BarChart3 },
          { key: 'vocabulary', label: 'Vocabulary Manager', icon: BookOpen },
          { key: 'quizzes', label: 'Quiz Manager', icon: Compass },
          { key: 'treasure', label: 'Treasure Hunt Manager', icon: Map },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key as AdminTab)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition ${
                tab === item.key
                  ? 'gradient-primary text-white shadow-md'
                  : 'glass-card text-slate-700  hover:bg-indigo-50 '
              }`}
            >
              <Icon className="w-4 h-4" />
              {item.label}
            </button>
          );
        })}
      </div>

      {tab === 'analytics' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Total Students', value: overview.totalStudents },
              { label: 'Active Streaks', value: overview.activeStreakStudents },
              { label: 'Avg Quiz Score', value: `${overview.averageQuizScore}%` },
              { label: 'Total Content', value: `${overview.totalVocabulary} words / ${overview.totalQuizzes} quizzes` },
            ].map((kpi) => (
              <div key={kpi.label} className="glass-card rounded-2xl p-5">
                <p className="text-xs font-bold uppercase text-slate-500 mb-1">{kpi.label}</p>
                <p className="text-2xl font-display font-extrabold text-slate-900 ">
                  {kpi.value}
                </p>
              </div>
            ))}
          </div>

          <div className="glass-card rounded-2xl p-6">
            <h2 className="text-base font-bold text-slate-900  mb-4">
              Vocabulary Distribution by Category
            </h2>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={vocabByCategory}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" opacity={0.3} />
                  <XAxis dataKey="category" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#4f46e5" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="glass-card rounded-2xl p-6 overflow-x-auto">
            <h2 className="text-base font-bold text-slate-900  flex items-center gap-2 mb-4">
              <Users className="w-5 h-5 text-indigo-500" />
              Enrolled Students ({students.length})
            </h2>
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200  text-slate-500">
                  <th className="py-2 pr-4">Name</th>
                  <th className="py-2 pr-4">Email</th>
                  <th className="py-2 pr-4">Level</th>
                  <th className="py-2 pr-4">Difficulty</th>
                  <th className="py-2 pr-4">XP</th>
                  <th className="py-2">Streak</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 ">
                {students.map(
                  (s: {
                    _id: string;
                    name: string;
                    email: string;
                    level: string;
                    adaptiveDifficulty: string;
                    xp: number;
                    streak?: { current: number };
                  }) => (
                    <tr key={s._id}>
                      <td className="py-2.5 pr-4 font-bold">{s.name}</td>
                      <td className="py-2.5 pr-4 text-slate-500">{s.email}</td>
                      <td className="py-2.5 pr-4">{s.level}</td>
                      <td className="py-2.5 pr-4 capitalize">{s.adaptiveDifficulty}</td>
                      <td className="py-2.5 pr-4 font-bold text-indigo-600">{s.xp}</td>
                      <td className="py-2.5">{s.streak?.current ?? 0}d</td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'vocabulary' && (
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="glass-card rounded-2xl p-5 space-y-3 h-fit">
            <h2 className="font-bold text-base flex items-center gap-2">
              <Plus className="w-4 h-4 text-indigo-500" />
              Add Vocabulary Word
            </h2>
            <input
              type="text"
              placeholder="Word (e.g. Horizon)"
              value={newWord.word}
              onChange={(e) => setNewWord({ ...newWord, word: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-white  border border-slate-200  text-sm"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={newWord.category}
                onChange={(e) => setNewWord({ ...newWord, category: e.target.value })}
                className="px-3 py-2 rounded-xl bg-white  border border-slate-200  text-xs font-semibold"
              >
                {VOCAB_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <select
                value={newWord.level}
                onChange={(e) => setNewWord({ ...newWord, level: e.target.value })}
                className="px-3 py-2 rounded-xl bg-white  border border-slate-200  text-xs font-semibold"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
            <input
              type="text"
              placeholder="Meaning"
              value={newWord.meaning}
              onChange={(e) => setNewWord({ ...newWord, meaning: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-white  border border-slate-200  text-sm"
            />
            <input
              type="text"
              placeholder="Example sentence"
              value={newWord.exampleSentence}
              onChange={(e) => setNewWord({ ...newWord, exampleSentence: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-white  border border-slate-200  text-sm"
            />
            <button
              type="button"
              disabled={!newWord.word.trim() || newWord.meaning.trim().length < 3 || newWord.exampleSentence.trim().length < 3 || createVocabMutation.isPending}
              onClick={() => createVocabMutation.mutate()}
              className="w-full py-2.5 rounded-xl gradient-primary text-white text-xs font-bold disabled:opacity-50"
            >
              Save Word
            </button>
          </div>

          <div className="lg:col-span-2 glass-card rounded-2xl p-5 space-y-2 max-h-[540px] overflow-y-auto">
            <h2 className="font-bold text-base mb-2">
              Vocabulary Catalog ({vocabQuery.data?.vocabulary?.length ?? 0})
            </h2>
            {(vocabQuery.data?.vocabulary || []).map((v) => (
              <div
                key={v._id}
                className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 "
              >
                <div className="min-w-0">
                  <p className="font-bold text-sm truncate">
                    {v.word}{' '}
                    <span className="text-xs font-normal text-slate-500">
                      ({v.category} • {v.level})
                    </span>
                  </p>
                  <p className="text-xs text-slate-500 truncate">{v.meaning}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setEditTarget({
                    kind: 'vocabulary',
                    id: v._id,
                    heading: `Edit ${v.word}`,
                    fields: { word: v.word, meaning: v.meaning, exampleSentence: v.exampleSentence },
                  })}
                  className="admin-edit-button"
                  aria-label={`Edit ${v.word}`}
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => deleteVocabMutation.mutate(v._id)}
                  className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 "
                  aria-label={`Delete ${v.word}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'quizzes' && (
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="glass-card rounded-2xl p-5 space-y-3 h-fit">
            <h2 className="font-bold text-base flex items-center gap-2">
              <Plus className="w-4 h-4 text-indigo-500" />
              Create Quick Quiz
            </h2>
            <input
              type="text"
              placeholder="Quiz Title"
              value={newQuiz.title}
              onChange={(e) => setNewQuiz({ ...newQuiz, title: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-white  border border-slate-200  text-sm"
            />
            <input
              type="text"
              placeholder="Short description"
              value={newQuiz.description}
              onChange={(e) => setNewQuiz({ ...newQuiz, description: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-white  border border-slate-200  text-sm"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={newQuiz.level}
                onChange={(e) => setNewQuiz({ ...newQuiz, level: e.target.value })}
                className="px-3 py-2 rounded-xl bg-white  border border-slate-200  text-xs font-semibold"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
              <select
                value={newQuiz.difficulty}
                onChange={(e) => setNewQuiz({ ...newQuiz, difficulty: e.target.value })}
                className="px-3 py-2 rounded-xl bg-white  border border-slate-200  text-xs font-semibold"
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>
            <input
              type="text"
              placeholder="Question prompt"
              value={newQuiz.questionText}
              onChange={(e) => setNewQuiz({ ...newQuiz, questionText: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-white  border border-slate-200  text-sm"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                placeholder="Option 1"
                value={newQuiz.option1}
                onChange={(e) => setNewQuiz({ ...newQuiz, option1: e.target.value })}
                className="px-3 py-2 rounded-xl bg-white  border border-slate-200  text-xs"
              />
              <input
                type="text"
                placeholder="Option 2"
                value={newQuiz.option2}
                onChange={(e) => setNewQuiz({ ...newQuiz, option2: e.target.value })}
                className="px-3 py-2 rounded-xl bg-white  border border-slate-200  text-xs"
              />
            </div>
            <input
              type="text"
              placeholder="Correct Answer (exact match)"
              value={newQuiz.correctAnswer}
              onChange={(e) => setNewQuiz({ ...newQuiz, correctAnswer: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-white  border border-slate-200  text-sm"
            />
            <input
              type="text"
              placeholder="Explanation"
              value={newQuiz.explanation}
              onChange={(e) => setNewQuiz({ ...newQuiz, explanation: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-white  border border-slate-200  text-sm"
            />
            <button
              type="button"
              disabled={newQuiz.title.trim().length < 3 || newQuiz.description.trim().length < 3 || newQuiz.questionText.trim().length < 3 || quizOptions.length < 2 || !newQuiz.correctAnswer.trim() || newQuiz.explanation.trim().length < 3 || createQuizMutation.isPending}
              onClick={() => createQuizMutation.mutate()}
              className="w-full py-2.5 rounded-xl gradient-primary text-white text-xs font-bold disabled:opacity-50"
            >
              Create Quiz
            </button>
          </div>

          <div className="lg:col-span-2 glass-card rounded-2xl p-5 space-y-2 max-h-[540px] overflow-y-auto">
            <h2 className="font-bold text-base mb-2">
              Quizzes ({quizzesQuery.data?.quizzes?.length ?? 0})
            </h2>
            {(quizzesQuery.data?.quizzes || []).map((q) => (
              <div
                key={q._id}
                className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 "
              >
                <div className="min-w-0">
                  <p className="font-bold text-sm truncate">
                    {q.title}{' '}
                    <span className="text-xs font-normal text-slate-500">
                      ({q.level} • {q.difficulty})
                    </span>
                  </p>
                  <p className="text-xs text-slate-500 truncate">{q.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setEditTarget({
                    kind: 'quiz',
                    id: q._id,
                    heading: `Edit ${q.title}`,
                    fields: {
                      title: q.title,
                      description: q.description,
                      topic: q.topic,
                      questionText: q.questions[0]?.questionText || '',
                      answerOptions: q.questions[0]?.options.join(' | ') || '',
                      correctAnswer: q.questions[0]?.correctAnswer || '',
                      explanation: q.questions[0]?.explanation || '',
                    },
                    questions: q.questions,
                  })}
                  className="admin-edit-button"
                  aria-label={`Edit ${q.title}`}
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => deleteQuizMutation.mutate(q._id)}
                  className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 "
                  aria-label={`Delete ${q.title}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'treasure' && (
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="glass-card rounded-2xl p-5 space-y-3 h-fit">
            <h2 className="font-bold text-base flex items-center gap-2">
              <Plus className="w-4 h-4 text-indigo-500" />
              Add Treasure Stage
            </h2>
            <input
              type="number"
              placeholder="Stage #"
              value={newStage.stageNumber}
              onChange={(e) => setNewStage({ ...newStage, stageNumber: Number(e.target.value) })}
              className="w-full px-3 py-2 rounded-xl bg-white  border border-slate-200  text-sm"
            />
            <input
              type="text"
              placeholder="Stage Title"
              value={newStage.title}
              onChange={(e) => setNewStage({ ...newStage, title: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-white  border border-slate-200  text-sm"
            />
            <input
              type="text"
              placeholder="Theme"
              value={newStage.theme}
              onChange={(e) => setNewStage({ ...newStage, theme: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-white  border border-slate-200  text-sm"
            />
            <input
              type="text"
              placeholder="Description"
              value={newStage.description}
              onChange={(e) => setNewStage({ ...newStage, description: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-white  border border-slate-200  text-sm"
            />
            <input
              type="text"
              placeholder="Clue text"
              value={newStage.clueText}
              onChange={(e) => setNewStage({ ...newStage, clueText: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-white  border border-slate-200  text-sm"
            />
            <input
              type="text"
              placeholder="Question"
              value={newStage.question}
              onChange={(e) => setNewStage({ ...newStage, question: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-white  border border-slate-200  text-sm"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                placeholder="Option 1"
                value={newStage.option1}
                onChange={(e) => setNewStage({ ...newStage, option1: e.target.value })}
                className="px-3 py-2 rounded-xl bg-white  border border-slate-200  text-xs"
              />
              <input
                type="text"
                placeholder="Option 2"
                value={newStage.option2}
                onChange={(e) => setNewStage({ ...newStage, option2: e.target.value })}
                className="px-3 py-2 rounded-xl bg-white  border border-slate-200  text-xs"
              />
            </div>
            <input
              type="text"
              placeholder="Correct Answer"
              value={newStage.correctAnswer}
              onChange={(e) => setNewStage({ ...newStage, correctAnswer: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-white  border border-slate-200  text-sm"
            />
            <input
              type="text"
              placeholder="Hint"
              value={newStage.hint}
              onChange={(e) => setNewStage({ ...newStage, hint: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-white  border border-slate-200  text-sm"
            />
            <input
              type="text"
              placeholder="Treasure Item Name"
              value={newStage.treasureItemName}
              onChange={(e) => setNewStage({ ...newStage, treasureItemName: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-white  border border-slate-200  text-sm"
            />
            <button
              type="button"
              disabled={newStage.title.trim().length < 2 || newStage.theme.trim().length < 2 || newStage.description.trim().length < 3 || newStage.clueText.trim().length < 3 || newStage.question.trim().length < 3 || stageOptions.length < 2 || !newStage.correctAnswer.trim() || newStage.hint.trim().length < 2 || newStage.treasureItemName.trim().length < 2 || createStageMutation.isPending}
              onClick={() => createStageMutation.mutate()}
              className="w-full py-2.5 rounded-xl gradient-primary text-white text-xs font-bold disabled:opacity-50"
            >
              Add Stage
            </button>
          </div>

          <div className="lg:col-span-2 glass-card rounded-2xl p-5 space-y-2 max-h-[540px] overflow-y-auto">
            <h2 className="font-bold text-base mb-2">
              Treasure Hunt Stages ({treasureQuery.data?.stages?.length ?? 0})
            </h2>
            {(treasureQuery.data?.stages || []).map((st) => (
              <div
                key={st._id}
                className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 "
              >
                <div className="min-w-0">
                  <p className="font-bold text-sm truncate">
                    Stage {st.stageNumber}: {st.title}{' '}
                    <span className="text-xs font-normal text-slate-500">
                      ({st.treasureItemName})
                    </span>
                  </p>
                  <p className="text-xs text-slate-500 truncate">{st.question}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setEditTarget({
                    kind: 'treasure',
                    id: st._id,
                    heading: `Edit stage ${st.stageNumber}`,
                    fields: {
                      title: st.title,
                      theme: st.theme,
                      description: st.description,
                      clueText: st.clueText,
                      question: st.question,
                      options: st.options.join(' | '),
                      correctAnswer: st.correctAnswer,
                      hint: st.hint,
                      treasureItemName: st.treasureItemName,
                    },
                  })}
                  className="admin-edit-button"
                  aria-label={`Edit stage ${st.stageNumber}`}
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => deleteStageMutation.mutate(st._id)}
                  className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 "
                  aria-label={`Delete stage ${st.stageNumber}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {editTarget && <div className="shared-modal-backdrop" onMouseDown={(event) => {
        if (event.target === event.currentTarget) setEditTarget(null);
      }}>
        <section className="shared-modal" role="dialog" aria-modal="true" aria-labelledby="edit-content-title">
          <button type="button" className="shared-modal-close" onClick={() => setEditTarget(null)} aria-label="Close edit content"><X size={18} /></button>
          <span className="eyebrow">CONTENT EDITOR</span>
          <h2 id="edit-content-title">{editTarget.heading}</h2>
          <div className="edit-fields">
            {Object.entries(editTarget.fields).map(([key, value]) => <label key={key}>
              <span>{key.replace(/([A-Z])/g, ' $1').replace(/^./, (letter) => letter.toUpperCase())}</span>
              {key === 'description' || key === 'meaning' || key === 'exampleSentence' || key === 'clueText' || key === 'question' || key === 'hint'
                ? <textarea rows={3} value={value} onChange={(event) => setEditTarget({ ...editTarget, fields: { ...editTarget.fields, [key]: event.target.value } })} />
                : <input value={value} onChange={(event) => setEditTarget({ ...editTarget, fields: { ...editTarget.fields, [key]: event.target.value } })} />}
            </label>)}
          </div>
          <div className="shared-modal-actions">
            <button type="button" className="button-secondary" onClick={() => setEditTarget(null)}>Cancel</button>
            <button type="button" className="button-primary" disabled={updateContentMutation.isPending} onClick={() => updateContentMutation.mutate(editTarget)}>
              <Save size={16} /> {updateContentMutation.isPending ? 'Saving…' : 'Save changes'}
            </button>
          </div>
        </section>
      </div>}
    </div>
  );
}
