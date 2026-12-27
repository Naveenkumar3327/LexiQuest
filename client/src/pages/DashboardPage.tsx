import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Award,
  BookOpen,
  Check,
  ChevronRight,
  CircleHelp,
  Compass,
  LockKeyhole,
  MapPinned,
  Mic,
  Sparkles,
  Target,
  Trophy,
  Volume2,
  Zap,
} from 'lucide-react';
import { api } from '../services/api';
import { ErrorState, LoadingState } from '../components/common/StateViews';
import type { AchievementItem, AdaptiveSummary, DailyChallengeItem, Lesson, LevelInfo, User } from '../types';

interface DashboardResponse {
  user: User;
  rank: number;
  adaptive: AdaptiveSummary;
  levels: LevelInfo[];
  dailyChallenges: DailyChallengeItem[];
  recentAttempts: Array<{ _id: string; score: number; topic: string; createdAt: string; quizId?: { title: string } }>;
  counts: {
    totalVocab: number;
    totalLessons: number;
    totalQuizzes: number;
    totalTreasureStages: number;
    totalAchievements: number;
    unlockedAchievements: number;
    completedLessons: number;
    completedQuizzes: number;
    wordsMastered: number;
    treasureStagesCompleted: number;
  };
}

const regionPositions = [
  { x: 16, y: 71, title: 'Picture Valley', icon: BookOpen },
  { x: 47, y: 43, title: 'Echo Cliffs', icon: Mic },
  { x: 78, y: 24, title: 'Wordsmith Ridge', icon: Sparkles },
];

function CompassProgress({ value }: { value: number }) {
  const clamped = Math.max(0, Math.min(100, value));
  const dash = 2 * Math.PI * 32;
  return <svg className="goal-compass" viewBox="0 0 76 76" role="img" aria-label={`${clamped}% of today's daily challenge targets complete`}>
    <circle cx="38" cy="38" r="32" fill="#f7f5ee" stroke="#eae6dc" strokeWidth="6" />
    <circle cx="38" cy="38" r="32" fill="none" stroke="#ffb51b" strokeWidth="6" strokeLinecap="round" strokeDasharray={`${dash * clamped / 100} ${dash}`} transform="rotate(-90 38 38)" />
    <path d="M38 20l5 18-5 18-5-18 5-18z" fill="#12377f" />
    <circle cx="38" cy="38" r="3.5" fill="#fff" />
  </svg>;
}

export function DashboardPage() {
  const navigate = useNavigate();
  const [view, setView] = useState<'map' | 'list'>('map');
  const dashboardQuery = useQuery<DashboardResponse>({
    queryKey: ['dashboard'],
    queryFn: async () => (await api.get('/gamification/dashboard')).data,
  });
  const lessonQuery = useQuery<{ lessons: Lesson[] }>({
    queryKey: ['atlas-lessons'],
    queryFn: async () => (await api.get('/learning/lessons')).data,
  });
  const levelsQuery = useQuery<{ levels: LevelInfo[] }>({
    queryKey: ['levels'],
    queryFn: async () => (await api.get('/learning/levels')).data,
  });
  const achievementQuery = useQuery<{ achievements: AchievementItem[] }>({
    queryKey: ['achievements'],
    queryFn: async () => (await api.get('/gamification/achievements')).data,
  });
  const recommendationsQuery = useQuery<{ recommendations: { lessons: Lesson[]; quizzes: Array<{ _id: string; title: string; topic: string; xpReward: number }> } }>({
    queryKey: ['dashboard-recommendations'],
    queryFn: async () => (await api.get('/learning/adaptive')).data,
  });

  const lessonsByLevel = useMemo(() => {
    const grouped = new Map<string, Lesson[]>();
    for (const lesson of lessonQuery.data?.lessons || []) {
      grouped.set(lesson.level, [...(grouped.get(lesson.level) || []), lesson]);
    }
    return grouped;
  }, [lessonQuery.data?.lessons]);

  if (dashboardQuery.isLoading) return <LoadingState message="Opening your Word Atlas..." />;
  if (dashboardQuery.isError || !dashboardQuery.data) {
    return <ErrorState message="Your Atlas could not load right now." onRetry={() => void dashboardQuery.refetch()} />;
  }
  if (lessonQuery.isError || levelsQuery.isError) {
    return <ErrorState message="Your learning map could not load its regions and lessons." onRetry={() => {
      void lessonQuery.refetch();
      void levelsQuery.refetch();
    }} />;
  }

  const { user, adaptive, dailyChallenges, recentAttempts, counts } = dashboardQuery.data;
  const levels = levelsQuery.data?.levels || dashboardQuery.data.levels;
  const orderedLevels = levels.slice().sort((a, b) => a.order - b.order);
  const currentLevelIndex = Math.max(0, orderedLevels.findIndex((level) => level.key === user.level));
  const challengeTargets = dailyChallenges.reduce((sum, challenge) => sum + challenge.targetCount, 0);
  const challengeProgress = dailyChallenges.reduce((sum, challenge) => sum + Math.min(challenge.targetCount, challenge.progress), 0);
  const challengePercent = challengeTargets ? Math.round((challengeProgress / challengeTargets) * 100) : 0;
  const nextLevel = orderedLevels[currentLevelIndex + 1];
  const previousThreshold = orderedLevels[currentLevelIndex]?.minXpRequired ?? 0;
  const levelProgress = nextLevel
    ? Math.max(0, Math.min(100, Math.round(((user.xp - previousThreshold) / Math.max(1, nextLevel.minXpRequired - previousThreshold)) * 100)))
    : 100;

  const currentLessons = lessonsByLevel.get(user.level) || [];
  const continueLesson = currentLessons.find((lesson) => !lesson.completed) ||
    (lessonQuery.data?.lessons || []).find((lesson) => !lesson.completed);
  const recentStamps = (achievementQuery.data?.achievements || [])
    .filter((achievement) => achievement.unlocked)
    .sort((first, second) => new Date(second.unlockedAt || 0).getTime() - new Date(first.unlockedAt || 0).getTime())
    .slice(0, 5);

  const getRegionStatus = (level: LevelInfo) => {
    const index = orderedLevels.findIndex((item) => item._id === level._id);
    const regionLessons = lessonsByLevel.get(level.key) || [];
    const lessonTotal = level.totalLessons ?? regionLessons.length;
    const lessonDone = regionLessons.filter((lesson) => lesson.completed).length;
    const quizTotal = level.totalQuizzes || 0;
    const quizDone = level.completedQuizzesCount || 0;
    if (lessonTotal + quizTotal > 0 && lessonDone >= lessonTotal && quizDone >= quizTotal) return 'complete';
    if (index === currentLevelIndex) return 'current';
    if (level.minXpRequired <= user.xp) return 'available';
    return 'locked';
  };

  const openLesson = (lesson: Lesson) => navigate(`/lessons/${lesson.slug}`);
  const challengeRoute = (type: string) => {
    const routes: Record<string, string> = { vocabulary: '/vocabulary', quiz: '/quizzes', speaking: '/speaking', treasure: '/treasure-hunt' };
    return routes[type] || '/levels';
  };

  return <div className="dashboard-page">
    <div className="page-intro">
      <div><span className="eyebrow"><MapPinned size={15} /> YOUR LEARNING WORLD</span><h2>Welcome back, {user.name.split(' ')[0]}.</h2><p>Your next place is ready. Keep exploring at a pace that works for you.</p></div>
      <span className="dashboard-difficulty"><Compass size={17} /> {adaptive.currentDifficulty} path <span>·</span> #{dashboardQuery.data.rank}</span>
    </div>

    <section className="atlas-overview" aria-label="Continue learning and daily progress">
      <div className="continue-card">
        <div><span className="eyebrow"><BookOpen size={15} /> CONTINUE LEARNING</span>
          <h2>{continueLesson?.title || (user.role === 'admin' ? 'Explore the learning atlas' : 'Choose your first lesson')}</h2>
          <p>{continueLesson ? `${continueLesson.topic} · ${continueLesson.estimatedMinutes} min · ${continueLesson.level}` : 'Open a region to see its lessons and activities.'}</p>
        </div>
        <Link to={continueLesson ? `/lessons/${continueLesson.slug}` : '/levels'} className="button-reward">{continueLesson ? 'Continue lesson' : 'Explore levels'} <ChevronRight size={18} /></Link>
      </div>

      <div className="atlas-sidecards">
        <article className="content-card goal-card"><CompassProgress value={challengePercent} /><div><h3>Daily compass</h3><p>{dailyChallenges.length ? `${challengeProgress} of ${challengeTargets} challenge steps` : 'No daily challenges are available yet.'}</p></div></article>
        <article className="content-card streak-card"><div><h3>Your streak</h3><p>{user.streak.current} {user.streak.current === 1 ? 'day' : 'days'} in a row · best {user.streak.longest}</p><div className="lantern-row" aria-label={`${Math.min(user.streak.current, 7)} of 7 streak lanterns lit`}>
          {Array.from({ length: 7 }, (_, index) => <span className={`lantern${index < Math.min(user.streak.current, 7) ? ' lit' : ''}`} key={index} />)}
        </div></div></article>
      </div>
    </section>

    <section className="content-card atlas-panel" aria-labelledby="atlas-heading">
      <div className="atlas-panel-head"><div><h2 id="atlas-heading">The Word Atlas</h2><p>Each region follows a real learning level. Completed lessons and current progress are marked on the route.</p></div>
        <div className="view-switch" role="group" aria-label="Atlas display"><button type="button" aria-pressed={view === 'map'} onClick={() => setView('map')}><MapPinned size={16} /> Map</button><button type="button" aria-pressed={view === 'list'} onClick={() => setView('list')}><BookOpen size={16} /> List</button></div>
      </div>

      {view === 'map' ? <div className="atlas-map" aria-label="Learning regions map">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path className="atlas-water" d="M0 0h100v100H0z" />
          <path className="atlas-land" d="M5 69C4 53 11 39 21 34c5-13 17-19 28-14 7-12 23-13 30-3 13 2 19 12 18 21 7 11-1 18-5 26-3 18-14 23-24 19-11 12-26 9-32 2-12 5-27 1-31-16z" />
          <path className="atlas-contour" d="M8 64c9-11 12-23 25-24s15 9 25 3 16-16 28-10M11 72c12-7 17-16 27-13s15 10 27 4 13-14 23-11M24 84c8-9 11-16 20-14s12 6 20 0 9-11 16-9" />
          {orderedLevels.length > 1 && <path className="atlas-route" d={`M${regionPositions[0].x},${regionPositions[0].y} C30,70 31,54 ${regionPositions[1].x},${regionPositions[1].y} S63,27 ${regionPositions[2].x},${regionPositions[2].y}`} />}
          {orderedLevels.length === 0 && <text x="50" y="53" textAnchor="middle" fill="#687386" fontSize="5">Learning regions will appear here.</text>}
        </svg>
        {orderedLevels.map((level, index) => {
          const position = regionPositions[index % regionPositions.length];
          const status = getRegionStatus(level);
          const Icon = status === 'complete' ? Check : status === 'locked' ? LockKeyhole : position.icon;
          return <button key={level._id} type="button" disabled={status === 'locked'} className={`atlas-place ${status}`} style={{ left: `${position.x}%`, top: `${position.y}%` }} onClick={() => navigate('/levels')} aria-label={`${position.title}, ${level.title}, ${status}. Open levels`}>
            <span className="atlas-place-pin"><Icon size={19} aria-hidden="true" /></span><span className="atlas-place-label">{position.title}</span>
          </button>;
        })}
        <div className="atlas-legend"><span><i className="legend-mark complete" />Completed</span><span><i className="legend-mark current" />Current</span><span><i className="legend-mark available" />Available</span><span><i className="legend-mark locked" />Locked by level XP</span></div>
      </div> : <div className="atlas-list">
        {orderedLevels.length === 0 && <p className="atlas-empty">Learning regions will appear when curriculum is available.</p>}
        {orderedLevels.map((level, index) => {
          const status = getRegionStatus(level);
          const lessons = lessonsByLevel.get(level.key) || [];
          const regionTitle = regionPositions[index % regionPositions.length].title;
          return <section key={level._id} className={`atlas-list-region ${status}`}>
            <div className="atlas-list-region-heading"><div><span className={`region-state state-${status}`}>{status === 'complete' ? 'Completed region' : status === 'locked' ? `Locked · ${level.minXpRequired} XP needed` : status === 'available' ? 'Available region' : 'Current region'}</span><h3>{regionTitle} <span>· {level.title}</span></h3><p>{level.description}</p></div><span className="region-count">{level.completedLessonsCount || 0}/{level.totalLessons || 0} lessons</span></div>
            {lessons.length ? lessons.map((lesson) => <button key={lesson._id} type="button" disabled={status === 'locked'} className="atlas-list-lesson" onClick={() => openLesson(lesson)}>
              <span className={`lesson-state-mark${lesson.completed ? ' lesson-done' : ''}`}>{lesson.completed ? <Check size={14} /> : status === 'locked' ? <LockKeyhole size={14} /> : <BookOpen size={14} />}</span><span>{lesson.title}<small>{lesson.topic} · {lesson.estimatedMinutes} min</small></span><span className="atlas-status">{lesson.completed ? 'Complete' : status === 'locked' ? 'Locked' : 'Open lesson'}</span><ChevronRight size={17} />
            </button>) : <p className="atlas-empty">No lessons in this region yet.</p>}
          </section>;
        })}
      </div>}
    </section>

    <section className="dashboard-activity-grid" aria-label="Daily challenges and recommendations">
      <article className="content-card"><div className="dashboard-section-heading"><div><span className="eyebrow"><Target size={15} /> TODAY’S FIELD NOTES</span><h2>Daily challenges</h2></div><Link to="/challenges">All challenges <ChevronRight size={15} /></Link></div>
        {dailyChallenges.length ? <div className="dashboard-challenge-list">{dailyChallenges.slice(0, 3).map((challenge) => <Link key={challenge._id} to={challengeRoute(challenge.type)} className="dashboard-challenge"><span className={`challenge-check${challenge.completed ? ' completed' : ''}`}>{challenge.completed ? <Check size={14} /> : <Target size={14} />}</span><span className="challenge-copy"><strong>{challenge.title}</strong><small>{challenge.progress}/{challenge.targetCount} · +{challenge.xpReward} XP</small></span><span className="challenge-mini-track"><i style={{ width: `${Math.min(100, Math.round((challenge.progress / Math.max(1, challenge.targetCount)) * 100))}%` }} /></span><ChevronRight size={16} /></Link>)}</div> : <p className="dashboard-inline-empty">No daily challenges are available right now.</p>}
      </article>
      <article className="content-card"><div className="dashboard-section-heading"><div><span className="eyebrow"><Sparkles size={15} /> BASED ON YOUR PRACTICE</span><h2>Suggested next steps</h2></div><Link to="/adaptive">How this works <ChevronRight size={15} /></Link></div>
        {recommendationsQuery.isLoading ? <p className="dashboard-inline-empty">Checking your learning path…</p> : recommendationsQuery.isError ? <div className="dashboard-inline-empty"><span>Suggestions could not load.</span><button type="button" className="passport-retry" onClick={() => void recommendationsQuery.refetch()}>Try again</button></div> : <div className="dashboard-recommendations">{recommendationsQuery.data?.recommendations.lessons.slice(0, 2).map((lesson) => <Link key={lesson._id} to={`/lessons/${lesson.slug}`}><BookOpen size={17} /><span><strong>{lesson.title}</strong><small>{lesson.topic} · +{lesson.xpReward} XP</small></span><ChevronRight size={16} /></Link>)}{recommendationsQuery.data?.recommendations.quizzes.slice(0, 1).map((quiz) => <Link key={quiz._id} to={`/quizzes/${quiz._id}`}><Target size={17} /><span><strong>{quiz.title}</strong><small>{quiz.topic} · +{quiz.xpReward} XP</small></span><ChevronRight size={16} /></Link>)}{!recommendationsQuery.data?.recommendations.lessons.length && !recommendationsQuery.data?.recommendations.quizzes.length && <p className="dashboard-inline-empty">Complete a lesson or quiz to build your recommendations.</p>}</div>}
      </article>
    </section>

    <section className="dashboard-lower" aria-label="Learning shortcuts and passport">
      <article className="content-card"><h2>Your next discoveries</h2><div className="dashboard-action-list">
        <Link className="dashboard-action" to="/vocabulary"><span><strong>Word cards</strong><small>{counts.wordsMastered} of {counts.totalVocab} mastered</small></span><BookOpen size={18} /></Link>
        <Link className="dashboard-action" to="/speaking"><span><strong>Speaking practice</strong><small>{user.stats.speakingCompleted} practice rounds completed</small></span><Volume2 size={18} /></Link>
        <Link className="dashboard-action" to="/quizzes"><span><strong>Quiz trail</strong><small>{counts.completedQuizzes} of {counts.totalQuizzes} quizzes completed</small></span><Target size={18} /></Link>
        <Link className="dashboard-action" to="/treasure-hunt"><span><strong>Treasure Hunt</strong><small>{counts.treasureStagesCompleted} of {counts.totalTreasureStages} stages discovered</small></span><Compass size={18} /></Link>
      </div></article>

      <article className="content-card"><div className="passport-heading"><div><span className="eyebrow"><Award size={15} /> YOUR PASSPORT</span><h2>Recent stamps</h2></div><Link to="/achievements" aria-label="View all passport stamps">View all <ChevronRight size={16} /></Link></div>
        {achievementQuery.isError ? <div className="passport-empty"><CircleHelp size={22} /><p>Passport stamps could not load.</p><button type="button" className="passport-retry" onClick={() => void achievementQuery.refetch()}>Try again</button></div> : recentStamps.length ? <div className="recent-stamps">{recentStamps.map((stamp) => <div className="stamp-chip" key={stamp._id} title={stamp.unlockedAt ? `Earned ${new Date(stamp.unlockedAt).toLocaleDateString()}` : stamp.title}><span><Trophy size={19} /></span><b>{stamp.title}</b></div>)}</div> : <div className="passport-empty"><CircleHelp size={22} /><p>Your first stamp is waiting. Finish a lesson or challenge to earn an achievement.</p><Link to="/levels">Choose a lesson <ChevronRight size={15} /></Link></div>}
        {recentAttempts.length > 0 && <p className="dashboard-recent-quiz"><Zap size={15} /> Latest quiz: {recentAttempts[0].quizId?.title || recentAttempts[0].topic} · {recentAttempts[0].score}%</p>}
        {nextLevel && <div className="level-progress"><div><span>Progress to {nextLevel.title}</span><b>{user.xp} / {nextLevel.minXpRequired} XP</b></div><div className="level-track"><span style={{ width: `${levelProgress}%` }} /></div></div>}
      </article>
    </section>
  </div>;
}
