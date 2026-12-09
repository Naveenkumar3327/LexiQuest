function normalizeWords(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9'\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

export interface SpeakingComparisonResult {
  targetText: string;
  spokenText: string;
  similarityScore: number;
  matchedWords: string[];
  missedWords: string[];
  extraWords: string[];
  feedback: string;
  disclaimer: string;
}

export function compareSpokenSentence(
  targetText: string,
  spokenText: string
): SpeakingComparisonResult {
  const targetWords = normalizeWords(targetText);
  const spokenWords = normalizeWords(spokenText);

  const spokenSet = new Set(spokenWords);
  const targetSet = new Set(targetWords);

  const matchedWords = targetWords.filter((w) => spokenSet.has(w));
  const missedWords = targetWords.filter((w) => !spokenSet.has(w));
  const extraWords = spokenWords.filter((w) => !targetSet.has(w));

  const recall = targetWords.length > 0 ? matchedWords.length / targetWords.length : 0;
  const precisionPenalty =
    spokenWords.length > targetWords.length
      ? Math.min(0.15, (spokenWords.length - targetWords.length) * 0.03)
      : 0;

  const similarityScore = Math.max(
    0,
    Math.min(100, Math.round((recall - precisionPenalty) * 100))
  );

  let feedback = 'Keep practicing! Listen to the audio prompt once more and try speaking slowly.';
  if (similarityScore >= 85) {
    feedback = 'Great match! Your spoken words closely matched the target sentence.';
  } else if (similarityScore >= 60) {
    feedback = 'Good effort! Most key words matched — check the missed words below and retry.';
  }

  return {
    targetText,
    spokenText,
    similarityScore,
    matchedWords: Array.from(new Set(matchedWords)),
    missedWords: Array.from(new Set(missedWords)),
    extraWords: Array.from(new Set(extraWords)),
    feedback,
    disclaimer:
      'Feedback uses basic browser speech-to-text word matching for local practice, not clinical or professional pronunciation scoring.',
  };
}
