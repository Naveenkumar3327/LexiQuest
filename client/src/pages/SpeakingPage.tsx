import { useEffect, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertCircle,
  CheckCircle2,
  Mic,
  MicOff,
  RotateCcw,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { api } from '../services/api';
import { useAuthStore } from '../store/authStore';
import { ErrorState, LoadingState } from '../components/common/StateViews';
import { playSound, speakText } from '../utils/sound';

interface SpeakingPrompt {
  id: string;
  level: string;
  category: string;
  text: string;
  hint: string;
}

interface CompareResult {
  targetText: string;
  spokenText: string;
  similarityScore: number;
  matchedWords: string[];
  missedWords: string[];
  feedback: string;
  disclaimer: string;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function SpeakingPage() {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [customTarget, setCustomTarget] = useState('');
  const [spokenText, setSpokenText] = useState('');
  const [listening, setListening] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const [comparison, setComparison] = useState<{
    result: CompareResult;
    reward: { awarded: boolean; xp: number; coins: number };
  } | null>(null);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const waveformRef = useRef<HTMLCanvasElement | null>(null);
  const queryClient = useQueryClient();
  const setUser = useAuthStore((s) => s.setUser);

  const SpeechRecognitionCtor =
    typeof window !== 'undefined'
      ? (
          window as unknown as {
            SpeechRecognition?: new () => SpeechRecognitionInstance;
            webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
          }
        ).SpeechRecognition ||
        (
          window as unknown as {
            webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
          }
        ).webkitSpeechRecognition
      : undefined;

  const speechSynthAvailable = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const speechRecAvailable = Boolean(SpeechRecognitionCtor);

  const stopAudioMonitor = () => {
    if (animationFrameRef.current !== null) window.cancelAnimationFrame(animationFrameRef.current);
    animationFrameRef.current = null;
    mediaStreamRef.current?.getTracks().forEach((track) => track.stop());
    mediaStreamRef.current = null;
    analyserRef.current = null;
    const context = audioContextRef.current;
    audioContextRef.current = null;
    if (context && context.state !== 'closed') void context.close();
  };

  useEffect(() => () => {
    recognitionRef.current?.stop();
    stopAudioMonitor();
  }, []);

  const { data, isLoading, isError, refetch } = useQuery<{
    prompts: SpeakingPrompt[];
    recentHistory: Array<{
      _id: string;
      targetText: string;
      spokenText: string;
      similarityScore: number;
      createdAt: string;
    }>;
  }>({
    queryKey: ['speaking-prompts'],
    queryFn: async () => (await api.get('/speaking/prompts')).data,
  });

  const compareMutation = useMutation({
    mutationFn: async (payload: { targetText: string; spokenText: string }) =>
      (await api.post('/speaking/compare', payload)).data,
    onSuccess: (res) => {
      if (res.user) setUser(res.user);
      setComparison({ result: res.result, reward: res.reward });
      if (res.reward?.awarded) {
        playSound('success');
      }
      void queryClient.invalidateQueries({ queryKey: ['speaking-prompts'] });
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
    onError: (error) => {
      const message = (error as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setMicError(message || 'Your practice result could not be saved. Please try again.');
    },
  });

  if (isLoading) return <LoadingState message="Preparing local speaking studio..." />;
  if (isError || !data) {
    return <ErrorState message="Failed to load speaking prompts." onRetry={() => void refetch()} />;
  }

  const prompts = data.prompts || [];
  const activePrompt = prompts[selectedIdx] || prompts[0];
  const targetSentence = customTarget.trim() || activePrompt?.text || '';

  const startListening = async () => {
    if (!SpeechRecognitionCtor) return;
    setMicError(null);
    setComparison(null);

    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        setMicError('Live microphone access is unavailable here. You can type your spoken phrase below.');
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      const audioContext = new AudioContext();
      audioContextRef.current = audioContext;
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 256;
      audioContext.createMediaStreamSource(stream).connect(analyser);
      analyserRef.current = analyser;

      const paintWave = () => {
        const canvas = waveformRef.current;
        const activeAnalyser = analyserRef.current;
        const context = canvas?.getContext('2d');
        if (!canvas || !context || !activeAnalyser) return;
        const samples = new Uint8Array(activeAnalyser.fftSize);
        activeAnalyser.getByteTimeDomainData(samples);
        context.clearRect(0, 0, canvas.width, canvas.height);
        context.beginPath();
        context.lineWidth = 2.5;
        context.strokeStyle = '#244b91';
        for (let index = 0; index < samples.length; index += 1) {
          const x = (index / (samples.length - 1)) * canvas.width;
          const y = (samples[index] / 255) * canvas.height;
          if (index === 0) context.moveTo(x, y);
          else context.lineTo(x, y);
        }
        context.stroke();
        animationFrameRef.current = window.requestAnimationFrame(paintWave);
      };
      const recognition = new SpeechRecognitionCtor();
      recognition.lang = 'en-US';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onresult = (event) => {
        const transcript = event.results[0]?.[0]?.transcript || '';
        setSpokenText(transcript);
        if (transcript.trim()) {
          compareMutation.mutate({ targetText: targetSentence, spokenText: transcript });
        }
      };

      recognition.onerror = (event) => {
        setMicError(
          event.error === 'not-allowed'
            ? 'Microphone permission was denied. Allow mic access in your browser or type your spoken phrase below.'
            : `Speech recognition stopped (${event.error}). You can retry or enter text manually.`
        );
        setListening(false);
        stopAudioMonitor();
      };

      recognition.onend = () => {
        setListening(false);
        stopAudioMonitor();
      };

      recognitionRef.current = recognition;
      setListening(true);
      recognition.start();
      animationFrameRef.current = window.requestAnimationFrame(paintWave);
    } catch (error) {
      setListening(false);
      stopAudioMonitor();
      const name = (error as { name?: string })?.name;
      setMicError(name === 'NotAllowedError' || name === 'PermissionDeniedError'
        ? 'Microphone permission was denied. Allow microphone access in your browser, or type your spoken phrase below.'
        : 'Could not start microphone practice. Check that the microphone is connected and try again.');
    }
  };

  const stopListening = () => {
    recognitionRef.current?.stop();
    setListening(false);
    stopAudioMonitor();
  };

  const handleReset = () => {
    setSpokenText('');
    setComparison(null);
    setMicError(null);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-slate-900 ">
          Pronunciation &amp; Speaking Practice
        </h1>
        <p className="text-sm text-slate-500 ">
          Powered locally by your browser&apos;s built-in Web Speech API — zero external speech services.
        </p>
      </div>

      {!speechRecAvailable && (
        <div className="p-4 rounded-2xl bg-amber-50  border border-amber-200  flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="text-xs text-amber-900 ">
            <p className="font-bold mb-0.5">Browser Speech Recognition Notice</p>
            <p>
              Microphone speech recognition (SpeechRecognition API) is not available in this browser
              (try Chrome or Edge locally for live mic input). You can still listen to English
              sentences and test text-matching practice below.
            </p>
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Prompt Selector */}
        <div className="glass-card rounded-2xl p-5 space-y-2.5">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-2">
            Practice Sentences
          </h2>
          {prompts.map((p, idx) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                setSelectedIdx(idx);
                setCustomTarget('');
                handleReset();
              }}
              className={`w-full text-left p-3 rounded-xl border transition ${
                selectedIdx === idx && !customTarget
                  ? 'bg-indigo-50  border-indigo-400 text-indigo-900 '
                  : 'bg-white/60  border-slate-200/70  hover:bg-indigo-50/50'
              }`}
            >
              <span className="text-[10px] font-bold uppercase text-indigo-600 ">
                {p.level} • {p.category}
              </span>
              <p className="text-xs font-semibold mt-0.5 line-clamp-2">{p.text}</p>
            </button>
          ))}
        </div>

        {/* Active Speaking Studio */}
        <div className="lg:col-span-2 space-y-5">
          <div className="glass-card rounded-3xl p-6">
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-100 text-indigo-700  ">
                Target Sentence
              </span>
              <button
                type="button"
                disabled={!speechSynthAvailable}
                onClick={() => speakText(targetSentence, 0.9)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-sky-50  text-sky-700  text-xs font-bold hover:bg-sky-100 transition disabled:opacity-50"
              >
                <Volume2 className="w-4 h-4" />
                Listen Slowly
              </button>
            </div>

            <p className="text-xl sm:text-2xl font-display font-bold text-slate-900  mb-2">
              “{targetSentence}”
            </p>
            {activePrompt?.hint && !customTarget && (
              <p className="text-xs text-slate-500  mb-5">
                Tip: {activePrompt.hint}
              </p>
            )}

            {/* Custom sentence input */}
            <div className="mb-5">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                Or practice your own English word/sentence:
              </label>
              <input
                type="text"
                value={customTarget}
                onChange={(e) => {
                  setCustomTarget(e.target.value);
                  setComparison(null);
                }}
                placeholder="Type any English word or sentence..."
                className="w-full px-3.5 py-2 rounded-xl bg-white  border border-slate-200  text-sm"
              />
            </div>

            {/* Mic Controls */}
            <p className="speech-workflow-state" aria-live="polite">
              {listening ? 'Recording from your microphone' : compareMutation.isPending ? 'Checking your transcript' : comparison ? 'Practice result ready' : 'Ready when you are'}
            </p>
            {listening && <div className="voice-river" role="status"><span><i /> Live microphone waveform</span><canvas ref={waveformRef} width={640} height={64} aria-label="Live waveform from microphone input" role="img" /></div>}
            <div className="flex flex-wrap items-center gap-3 mb-4">
              {speechRecAvailable && (
                <button
                  type="button"
                  disabled={compareMutation.isPending}
                  onClick={listening ? stopListening : startListening}
                  className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold text-white shadow-md transition ${
                    listening
                      ? 'bg-rose-600 hover:bg-rose-700 animate-pulse'
                      : 'gradient-primary hover:opacity-95'
                  }`}
                >
                  {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                  {listening ? 'Stop Listening' : 'Start Microphone'}
                </button>
              )}

              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-slate-100  text-slate-700  text-sm font-bold hover:bg-slate-200 transition"
              >
                <RotateCcw className="w-4 h-4" />
                Retry Practice
              </button>
            </div>

            {micError && (
              <p className="text-xs text-rose-600  mb-3">{micError}</p>
            )}

            {/* Recognized Speech / Manual Check */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-600 ">
                Recognized Speech (or type to test matching):
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={spokenText}
                  onChange={(e) => setSpokenText(e.target.value)}
                  placeholder="Speak into your microphone or type what you said..."
                  className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-50  border border-slate-200  text-sm"
                />
                <button
                  type="button"
                  disabled={!spokenText.trim() || compareMutation.isPending}
                  onClick={() =>
                    compareMutation.mutate({ targetText: targetSentence, spokenText })
                  }
                  className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold disabled:opacity-50"
                >
                  Compare
                </button>
              </div>
            </div>
          </div>

          {/* Matching Feedback */}
          {comparison && (
            <div className="glass-card rounded-3xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-bold text-lg text-slate-900  flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                  Text Match Score: {comparison.result.similarityScore}%
                </h3>
                {comparison.reward.awarded && (
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-100 text-emerald-700   text-xs font-bold">
                    <Sparkles className="w-3.5 h-3.5" />+{comparison.reward.xp} XP • +
                    {comparison.reward.coins} Coins
                  </span>
                )}
              </div>

              <p className="text-sm text-slate-700 ">
                {comparison.result.feedback}
              </p>

              <div className="grid sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-emerald-50 ">
                  <p className="font-bold text-emerald-700  mb-1">
                    Matched Words
                  </p>
                  <p className="text-slate-700 ">
                    {comparison.result.matchedWords.join(', ') || 'None yet'}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-amber-50 ">
                  <p className="font-bold text-amber-700  mb-1">
                    Missed Words
                  </p>
                  <p className="text-slate-700 ">
                    {comparison.result.missedWords.join(', ') || 'None — great job!'}
                  </p>
                </div>
              </div>

              <p className="text-[11px] text-slate-400 italic">{comparison.result.disclaimer}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
