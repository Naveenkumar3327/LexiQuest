import { useQuery } from '@tanstack/react-query';
import { Award, CalendarDays, Check, LockKeyhole, Sparkles } from 'lucide-react';
import { api } from '../services/api';
import { EmptyState, ErrorState, LoadingState } from '../components/common/StateViews';
import type { AchievementItem } from '../types';

export function AchievementsPage() {
  const { data, isLoading, isError, refetch } = useQuery<{ achievements: AchievementItem[] }>({
    queryKey: ['achievements'],
    queryFn: async () => (await api.get('/gamification/achievements')).data,
  });

  if (isLoading) return <LoadingState message="Opening your passport..." />;
  if (isError || !data) return <ErrorState message="Your passport could not load." onRetry={() => void refetch()} />;

  const stamps = data.achievements || [];
  const unlocked = stamps.filter((stamp) => stamp.unlocked);
  const earnedDate = (value: string | null) => value
    ? new Date(value).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
    : null;

  return <div className="passport-page">
    <div className="page-intro"><div><span className="eyebrow"><Award size={15} /> YOUR COLLECTED MOMENTS</span><h2>Learning Passport</h2><p>Each stamp marks a milestone from your lessons, words, quizzes, and speaking practice.</p></div><div className="passport-counter"><strong>{unlocked.length}</strong><span>of {stamps.length} stamps earned</span></div></div>
    <section className="passport-cover" aria-label="Passport summary"><div className="passport-cover-seal"><Sparkles size={26} /></div><div><span>LEXIQUEST · WORD ATLAS</span><h2>Your journey, collected.</h2><p>Earned stamps are dated from your saved progress.</p></div><div className="passport-cover-number">{String(unlocked.length).padStart(2, '0')}<small>STAMP{unlocked.length === 1 ? '' : 'S'}</small></div></section>
    {stamps.length === 0 ? <EmptyState title="Your passport is ready" description="Achievements will appear here as you explore lessons and practise new skills." /> : <div className="passport-stamp-grid">
      {stamps.map((stamp) => <article key={stamp._id} className={`passport-stamp ${stamp.unlocked ? 'earned' : 'unearned'}`} aria-label={`${stamp.title}: ${stamp.unlocked ? 'earned' : 'not yet earned'}`}>
        <div className="passport-stamp-ring"><div className="passport-stamp-inner">{stamp.unlocked ? <Award size={26} /> : <LockKeyhole size={23} />}</div>{stamp.unlocked && <span className="passport-check"><Check size={13} /></span>}</div>
        <div className="passport-stamp-copy"><span className="stamp-status">{stamp.unlocked ? 'STAMP COLLECTED' : 'AWAITING YOUR VISIT'}</span><h3>{stamp.title}</h3><p>{stamp.description}</p><div className="passport-stamp-meta">{stamp.unlockedAt ? <span><CalendarDays size={14} /> {earnedDate(stamp.unlockedAt)}</span> : <span>{stamp.threshold} {stamp.criteriaType.replace(/_/g, ' ')}</span>}<strong>+{stamp.xpReward} XP</strong></div></div>
      </article>)}
    </div>}
  </div>;
}
