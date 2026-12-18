/**
 * Mode survie (ex-révision) : des questions déjà jouées, à la suite, sans fin ; une seule
 * vie, la première erreur termine la partie. Une partie par jour, record conservé. Pur.
 */
import type { DateKey } from './dates';

export type SurvivalRecord = { best: number; lastDay: string; lastScore: number };

export const EMPTY_SURVIVAL: SurvivalRecord = { best: 0, lastDay: '', lastScore: 0 };

/** Questions minimum pour ouvrir le mode (sinon : « joue encore quelques jours »). */
export const SURVIVAL_MIN = 10;

export function canPlaySurvival(r: SurvivalRecord, today: DateKey): boolean {
  return r.lastDay !== today;
}

/** Enregistre une partie (dès son début avec 0, puis à la fin avec le score). */
export function recordSurvival(
  r: SurvivalRecord,
  today: DateKey,
  score: number,
): { record: SurvivalRecord; newBest: boolean } {
  const newBest = score > r.best;
  return {
    record: { best: Math.max(r.best, score), lastDay: today, lastScore: score },
    newBest,
  };
}

/** Paquet du jour : sans doublons, mélangé de façon stable pour la graine (le jour). */
export function survivalDeck<Q extends { id: string }>(questions: readonly Q[], seed: string): Q[] {
  const unique = [...new Map(questions.map((q) => [q.id, q])).values()];
  let h = [...seed].reduce((acc, c) => (acc * 31 + c.charCodeAt(0)) >>> 0, 2166136261);
  const rand = () => {
    h = (h * 1664525 + 1013904223) >>> 0;
    return h / 2 ** 32;
  };
  for (let i = unique.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [unique[i], unique[j]] = [unique[j]!, unique[i]!];
  }
  return unique;
}
