/**
 * Mini-test d'anglais du premier lancement (SPEC §9) : 5 questions de difficulté
 * croissante, une par palier ; le score propose un niveau (modifiable ensuite).
 */
import type { EnglishLevel } from './themes';

export interface EnglishTestQuestion {
  readonly question: string;
  readonly choices: readonly string[];
  readonly answer: number;
}

export const ENGLISH_TEST: readonly EnglishTestQuestion[] = [
  { question: 'I ___ a student.', choices: ['is', 'am', 'are', 'be'], answer: 1 },
  {
    question: 'Yesterday, we ___ to the cinema.',
    choices: ['go', 'goes', 'went', 'gone'],
    answer: 2,
  },
  {
    question: 'She has lived in London ___ ten years.',
    choices: ['since', 'for', 'during', 'from'],
    answer: 1,
  },
  {
    question: 'If I ___ more time, I would travel more.',
    choices: ['have', 'will have', 'had', 'would have'],
    answer: 2,
  },
  {
    question: 'Hardly ___ the house when it started to rain.',
    choices: ['I had left', 'had I left', 'I left', 'did I leave'],
    answer: 1,
  },
];

export const ENGLISH_LEVEL_NAMES: Readonly<Record<EnglishLevel, string>> = {
  beginner: 'Débutant',
  intermediate: 'Moyen',
  advanced: 'Avancé',
};

/** 0–1 bonne réponse → débutant, 2–3 → moyen, 4–5 → avancé. */
export function levelFromScore(score: number): EnglishLevel {
  if (score >= 4) return 'advanced';
  if (score >= 2) return 'intermediate';
  return 'beginner';
}
