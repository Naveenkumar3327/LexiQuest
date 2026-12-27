import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, CheckCircle2, RotateCw, Search, Sparkles, Volume2 } from 'lucide-react';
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
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const queryClient = useQueryClient();
  const setUser = useAuthStore((state) => state.setUser);

  const { data, isLoading, isError, refetch } = useQuery<{
    categories: string[];
    total: number;
    vocabulary: VocabularyWord[];
  }>({
    queryKey: ['vocabulary', category, level, search],
    queryFn: async () => (await api.get('/vocabulary', { params: { category, level, search } })).data,
  });

  const masterMutation = useMutation({
    mutationFn: async (wordId: string) => (await api.post(`/vocabulary/${wordId}/master`)).data,
    onSuccess: (res) => {
      if (res.user) setUser(res.user);
      playSound(res.reward?.awarded ? 'coin' : 'click');
      setToast(res.message);
      window.setTimeout(() => setToast(null), 3500);
      void queryClient.invalidateQueries({ queryKey: ['vocabulary'] });
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
    onError: (error) => {
      const message = (error as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setToast(message || 'Could not update this word. Please try again.');
      window.setTimeout(() => setToast(null), 3500);
    },
  });

  const categories = ['All', ...(data?.categories || [])];
  const words = data?.vocabulary || [];

  return <div className="vocabulary-page">
    <div className="page-intro"><div><span className="eyebrow"><Sparkles size={15} /> FIELD JOURNAL</span><h2>Word cards</h2><p>Turn a picture card to explore its meaning, example, and spoken form.</p></div>{toast && <div className="inline-feedback" role="status"><Sparkles size={16} />{toast}</div>}</div>

    <section className="content-card word-filters" aria-label="Filter vocabulary cards">
      <div className="word-filter-row"><label className="word-search"><Search size={18} aria-hidden="true" /><span className="sr-only">Search vocabulary</span><input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search words or meanings" /></label>
        <label className="word-level"><span className="sr-only">Filter by level</span><select value={level} onChange={(event) => setLevel(event.target.value)}><option value="All">All levels</option><option value="Beginner">Beginner</option><option value="Intermediate">Intermediate</option><option value="Advanced">Advanced</option></select></label>
      </div>
      <div className="word-category-row" aria-label="Vocabulary categories">{categories.map((item) => <button key={item} type="button" aria-pressed={category === item} onClick={() => setCategory(item)}>{item}</button>)}</div>
    </section>

    {isLoading ? <LoadingState message="Loading picture vocabulary cards..." /> : isError ? <ErrorState message="Your field journal could not load." onRetry={() => void refetch()} /> : words.length === 0 ? <EmptyState title="No word cards found" description="Try another search or clear your filters to see more words." action={<button type="button" className="button-secondary" onClick={() => { setSearch(''); setCategory('All'); setLevel('All'); }}>Clear filters</button>} /> : <section className="field-card-grid" aria-label={`${words.length} vocabulary cards`}>
      {words.map((item) => <article key={item._id} className="field-card">
        <div className="field-card-art"><SafeImage src={item.imageUrl} alt={`Illustration of ${item.word}`} className="field-card-image" /><span className="field-card-category">{item.category}</span><span className="field-card-level">{item.level}</span>{item.mastered && <span className="field-card-collected"><CheckCircle2 size={15} /> Collected</span>}</div>
        <div className="field-card-body"><div className="field-card-title"><div><h3>{item.word}</h3><p>{item.partOfSpeech}{item.phonetic ? ` · ${item.phonetic}` : ''}</p></div><button type="button" className="field-audio-button" onClick={() => speakText(item.word)} aria-label={`Listen to the word ${item.word}`}><Volume2 size={18} /></button></div>
          {revealed[item._id] ? <div id={`word-back-${item._id}`} className="field-card-back" aria-live="polite"><p className="field-back-label">MEANING</p><p className="field-meaning">{item.meaning}</p><p className="field-back-label">IN A SENTENCE</p><p className="field-example">“{item.exampleSentence}”</p><div className="field-card-actions"><button type="button" className="button-secondary field-turn-button" aria-expanded={true} onClick={() => setRevealed((current) => ({ ...current, [item._id]: false }))}><ArrowLeft size={16} /> Picture</button><button type="button" disabled={masterMutation.isPending || item.mastered} onClick={() => masterMutation.mutate(item._id)} className={item.mastered ? 'button-secondary field-mastered' : 'button-primary field-mastered'}><CheckCircle2 size={16} />{item.mastered ? 'Mastered' : `Know this word · +${item.xpReward} XP`}</button></div></div> : <div className="field-card-front"><p>Look closely, say the word aloud, then turn the card to check its meaning.</p><button type="button" className="button-primary field-turn-button" aria-expanded={false} onClick={() => setRevealed((current) => ({ ...current, [item._id]: true }))}><RotateCw size={16} /> Turn card</button></div>}
        </div>
      </article>)}
    </section>}
  </div>;
}
