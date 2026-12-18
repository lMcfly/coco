/** Bilan d'une semaine (lundi → dimanche), montré le lundi suivant. Pur. */
import { addDays, type DateKey } from './dates';
import { mondayOf } from './ranking';
import { isWonRecord } from './repair';
import type { DayRecords } from './road';

export type WeekSummary = {
  monday: DateKey;
  played: number;
  coins: number;
  points: number;
  perfect: number;
};

/** Semaine précédente, à montrer si l'on est lundi et qu'elle a été jouée au moins une fois. */
export function lastWeekSummary(records: DayRecords, today: DateKey): WeekSummary | null {
  if (mondayOf(today) !== today) return null;
  const monday = addDays(today, -7);
  const days = Array.from({ length: 7 }, (_, i) => records[addDays(monday, i)]).filter(
    (r) => r !== undefined,
  );
  if (!days.length) return null;
  return {
    monday,
    played: days.length,
    coins: days.filter((r) => isWonRecord(r)).length,
    points: days.reduce((sum, r) => sum + r.score, 0),
    perfect: days.filter((r) => r.score === 5).length,
  };
}

export function weekLine(w: WeekSummary): string {
  const perfect = w.perfect ? ` · ${w.perfect} sans-faute ✨` : '';
  return `${w.coins}/7 pièces · ${w.points} points${perfect}`;
}
