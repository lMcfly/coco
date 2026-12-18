/** Révision et carnet : ce qu'on a appris, ce qu'on a raté. Pur. */
import type { DateKey } from './dates';

export interface LearnQuestion {
  question: string;
  choices: readonly string[];
  answer: number;
  explanation: string;
  wiki?: string | undefined;
  photo?: string | undefined;
}

export interface PlayedDay<Q extends LearnQuestion = LearnQuestion> {
  date: DateKey;
  questions: readonly Q[];
  /** Réponses choisies ; absentes pour les jours joués avant la v3. */
  picks?: readonly number[] | undefined;
}

export interface LearnItem<Q extends LearnQuestion = LearnQuestion> {
  date: DateKey;
  index: number;
  question: Q;
  /** true juste, false raté, null inconnu (jour joué avant l'enregistrement des réponses). */
  ok: boolean | null;
}

/** Toutes les questions des jours joués, du plus récent au plus ancien. */
export function learnedItems<Q extends LearnQuestion>(
  days: readonly PlayedDay<Q>[],
): LearnItem<Q>[] {
  return [...days]
    .sort((a, b) => b.date.localeCompare(a.date))
    .flatMap((day) =>
      day.questions.map((question, index) => {
        const pick = day.picks?.[index];
        return {
          date: day.date,
          index,
          question,
          ok: pick === undefined ? null : pick === question.answer,
        };
      }),
    );
}

/** Questions ratées, à réviser (les plus récentes d'abord, au plus `limit`). */
export function missedItems<Q extends LearnQuestion>(
  days: readonly PlayedDay<Q>[],
  limit = 10,
): LearnItem<Q>[] {
  return learnedItems(days)
    .filter((item) => item.ok === false)
    .slice(0, limit);
}

/**
 * Question bonus du dimanche : une question de la semaine écoulée, de préférence une
 * question ratée (seconde chance), choisie de façon stable pour la journée.
 */
export function pickBonus<Q extends LearnQuestion>(
  days: readonly PlayedDay<Q>[],
  seed: string,
): LearnItem<Q> | null {
  const all = learnedItems(days);
  const missed = all.filter((item) => item.ok === false);
  const pool = missed.length ? missed : all;
  if (!pool.length) return null;
  const hash = [...seed].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
  return pool[hash % pool.length] as LearnItem<Q>;
}

/** Dimanche ? (jour du bonus) */
export function isSunday(date: DateKey): boolean {
  return new Date(`${date}T12:00:00Z`).getUTCDay() === 0;
}
