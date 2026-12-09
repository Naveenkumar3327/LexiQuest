import { useThemeStore } from '../store/themeStore';

type SoundEffect = 'success' | 'coin' | 'level-up' | 'click';

export function playSound(effect: SoundEffect): void {
  try {
    if (!useThemeStore.getState().soundEnabled) return;
    if (typeof Audio === 'undefined') return;
    const audio = new Audio(`/sounds/${effect}.wav`);
    audio.volume = 0.35;
    void audio.play().catch(() => {
      // Ignore autoplay restrictions in headless or muted browsers
    });
  } catch {
    // Graceful no-op
  }
}

export function speakText(text: string, rate = 0.95): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return false;
  }
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = rate;
    utterance.pitch = 1.02;
    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    return false;
  }
}
