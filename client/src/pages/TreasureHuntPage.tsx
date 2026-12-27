import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Check, CheckCircle2, Compass, Gem, HelpCircle, LockKeyhole, MapPin, PackageOpen, Sparkles, X } from 'lucide-react';
import { api } from '../services/api';
import { useAuthStore } from '../store/authStore';
import { EmptyState, ErrorState, LoadingState } from '../components/common/StateViews';
import { playSound } from '../utils/sound';
import type { TreasureStage } from '../types';

interface SubmitResult {
  correct: boolean;
  message: string;
  treasureItemName?: string;
  reward?: { awarded: boolean; xp: number; coins: number };
}

export function TreasureHuntPage() {
  const [activeStage, setActiveStage] = useState<TreasureStage | null>(null);
  const [selectedOption, setSelectedOption] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [result, setResult] = useState<SubmitResult | null>(null);
  const queryClient = useQueryClient();
  const setUser = useAuthStore((state) => state.setUser);
  const { data, isLoading, isError, refetch } = useQuery<{
    currentStageNumber: number;
    completedCount: number;
    stages: TreasureStage[];
  }>({ queryKey: ['treasure-stages'], queryFn: async () => (await api.get('/treasure-hunt')).data });

  const submitMutation = useMutation({
    mutationFn: async ({ stageNumber, answer }: { stageNumber: number; answer: string }) =>
      (await api.post(`/treasure-hunt/${stageNumber}/submit`, { answer })).data,
    onSuccess: (response) => {
      if (response.user) setUser(response.user);
      setResult({ correct: Boolean(response.correct), message: response.message, treasureItemName: response.treasureItemName, reward: response.reward });
      if (response.correct) {
        playSound('level-up');
        void queryClient.invalidateQueries({ queryKey: ['treasure-stages'] });
        void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      }
    },
    onError: (error) => {
      const message = (error as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setResult({ correct: false, message: message || 'Your answer could not be checked. Please try again.' });
    },
  });

  useEffect(() => {
    if (!activeStage) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setActiveStage(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeStage]);

  if (isLoading) return <LoadingState message="Charting the Treasure Hunt island..." />;
  if (isError || !data) return <ErrorState message="The expedition map could not load." onRetry={() => void refetch()} />;

  const stages = data.stages || [];
  const openStage = (stage: TreasureStage) => {
    if (!stage.unlocked) return;
    setActiveStage(stage);
    setSelectedOption('');
    setShowHint(false);
    setResult(null);
  };
  const closeStage = () => setActiveStage(null);

  return <div className="treasure-page">
    <div className="page-intro"><div><span className="eyebrow"><Compass size={15} /> THE ISLAND EXPEDITION</span><h2>Treasure Hunt</h2><p>Follow the clues across the island. Each solved stage opens the next part of the route.</p></div><div className="treasure-counter"><Gem size={20} /><strong>{data.completedCount} / {stages.length}</strong><span>treasures found</span></div></div>
    {stages.length === 0 ? <EmptyState title="No treasure stages are ready" description="Check back when an expedition is available." action={<Link to="/quizzes" className="button-primary">Practise with a quiz</Link>} /> : <>
      <section className="treasure-map-frame" aria-labelledby="expedition-map-title"><div className="treasure-map-heading"><div><span className="eyebrow">FIELD MAP</span><h3 id="expedition-map-title">The island route</h3></div><div className="treasure-map-key"><span><i className="map-key-dot collected" />Found</span><span><i className="map-key-dot current" />Open</span><span><i className="map-key-dot locked" />Locked</span></div></div>
        <div className="treasure-map-surface">
          <svg className="treasure-map-illustration" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <path className="treasure-island-shape" d="M4 55C8 37 21 28 33 32c8-16 21-20 31-10 12-13 27-6 29 9 9 8 7 21 0 27-1 18-14 26-27 20-10 12-24 11-32 4-12 7-26-4-25-16C2 64 2 60 4 55z" />
            <path className="treasure-river" d="M7 62c13-8 9-24 22-20s12 19 24 11 5-27 20-25 12 15 21 6" />
            <polyline className="treasure-ink-trail" points={stages.map((stage) => `${stage.mapPosition.x},${stage.mapPosition.y}`).join(' ')} />
          </svg>
          {stages.map((stage) => <button key={stage._id} type="button" disabled={!stage.unlocked} onClick={() => openStage(stage)} style={{ left: `${stage.mapPosition.x}%`, top: `${stage.mapPosition.y}%` }} className={`treasure-map-marker ${stage.completed ? 'completed' : stage.unlocked ? 'ready' : 'locked'}`} aria-label={`Stage ${stage.stageNumber}: ${stage.title}, ${stage.completed ? 'completed' : stage.unlocked ? 'ready' : 'locked'}`}>
            <span className="treasure-map-pin">{stage.completed ? <Check size={18} /> : stage.unlocked ? <MapPin size={18} /> : <LockKeyhole size={16} />}</span><span className="treasure-map-label">{stage.stageNumber}. {stage.title}</span>
          </button>)}
          <span className="treasure-map-place place-north">THE NORTH COVE</span><span className="treasure-map-place place-east">OLD LIGHTHOUSE</span><span className="treasure-map-place place-south">FERN HOLLOW</span>
        </div>
      </section>

      <section className="treasure-stage-section" aria-label="Expedition stages"><div className="treasure-stage-heading"><h3>Expedition stages</h3><p>Complete the open clue to continue.</p></div><div className="treasure-stage-list">
        {stages.map((stage) => <button key={stage._id} type="button" disabled={!stage.unlocked} onClick={() => openStage(stage)} className={`treasure-stage-card ${stage.completed ? 'completed' : stage.unlocked ? 'ready' : 'locked'}`}>
          <span className="treasure-stage-icon">{stage.completed ? <CheckCircle2 size={19} /> : stage.unlocked ? <MapPin size={19} /> : <LockKeyhole size={17} />}</span><span className="treasure-stage-copy"><small>STAGE {stage.stageNumber} · {stage.theme}</small><strong>{stage.title}</strong><span>{stage.treasureItemName}</span></span><span className="treasure-stage-state">{stage.completed ? 'Found' : stage.unlocked ? 'Open clue' : 'Locked'}</span>
        </button>)}
      </div></section>
    </>}

    {activeStage && <div className="shared-modal-backdrop treasure-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) closeStage(); }}>
      <section className="treasure-modal" role="dialog" aria-modal="true" aria-labelledby="treasure-stage-title">
        <button type="button" className="shared-modal-close" onClick={closeStage} aria-label="Close clue"><X size={19} /></button>
          <span className="eyebrow"><MapPin size={15} /> STAGE {activeStage.stageNumber} · {activeStage.theme}</span>
        <h2 id="treasure-stage-title">{activeStage.title}</h2><p className="treasure-stage-description">{activeStage.description}</p>
        {result?.correct ? <motion.div className="treasure-reveal" initial={{ opacity: 0, y: 12, scale: .94 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: .4 }}>
          <span className="treasure-chest"><PackageOpen size={38} /></span><span className="treasure-reveal-label">TREASURE DISCOVERED</span><h3>{result.treasureItemName || activeStage.treasureItemName}</h3><p>{result.message}</p><button type="button" className="button-primary" onClick={closeStage}>Continue expedition <Compass size={17} /></button>
        </motion.div> : <>
          <div className="treasure-clue-card"><span>THE CLUE · {activeStage.challengeType.replace(/_/g, ' ')}</span><p>{activeStage.clueText}</p><strong>{activeStage.question}</strong></div>
          <div className="treasure-answer-list" role="group" aria-label="Choose your answer">{activeStage.options.map((option) => <button key={option} type="button" aria-pressed={selectedOption === option} onClick={() => setSelectedOption(option)} className={selectedOption === option ? 'selected' : ''}>{option}</button>)}</div>
          <div className="treasure-clue-actions"><button type="button" className="treasure-hint-button" aria-expanded={showHint} onClick={() => setShowHint((current) => !current)}><HelpCircle size={17} />{showHint ? 'Hide hint' : 'Reveal hint'}</button><span>Reward · +{activeStage.xpReward} XP · +{activeStage.coinReward} coins</span></div>
          {showHint && <p className="treasure-hint"><Sparkles size={16} />{activeStage.hint}</p>}
          {result && <p className="treasure-answer-feedback" role="alert">{result.message}</p>}
          <button type="button" className="button-reward treasure-submit" disabled={!selectedOption || submitMutation.isPending} onClick={() => submitMutation.mutate({ stageNumber: activeStage.stageNumber, answer: selectedOption })}>{submitMutation.isPending ? 'Checking the clue…' : 'Open the chest'} <Gem size={18} /></button>
        </>}
      </section>
    </div>}
  </div>;
}
