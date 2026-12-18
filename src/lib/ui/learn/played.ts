/** Charge les questions des jours déjà joués (révision, carnet, bonus). */
import type { DateKey } from '../../core/dates';
import type { PlayedDay } from '../../core/learn';
import { fetchQuestions } from '../../data/questions';
import { questionsFor, type Question } from '../../schema/question';
import type { Progress } from '../../storage/progress';

/** Jours joués de `dates` (fichiers absents ou illisibles ignorés). */
export async function loadPlayedDays(
  progress: Progress,
  dates: readonly DateKey[],
): Promise<PlayedDay<Question>[]> {
  const level = progress.player?.englishLevel ?? 'beginner';
  const loaded = await Promise.all(
    dates.map(async (date) => {
      const r = await fetchQuestions(date);
      if (r.status !== 'ok') return null;
      try {
        return { date, questions: questionsFor(r.file, level), picks: progress.days[date]?.picks };
      } catch {
        return null;
      }
    }),
  );
  return loaded.filter((d) => d !== null);
}

/** Les `count` derniers jours joués (du plus récent au plus ancien), éventuellement filtrés. */
export function lastPlayed(
  progress: Progress,
  count: number,
  keep: (date: DateKey) => boolean = () => true,
): DateKey[] {
  return Object.keys(progress.days).filter(keep).sort().reverse().slice(0, count);
}
