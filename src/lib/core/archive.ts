/** Archives et récap de fin de mois (SPEC §5) : calculs purs sur les jours enregistrés. */
import { addMonths, datesOfMonth, monthOf, type DateKey, type MonthKey } from './dates';
import type { DayRecord } from './repair';
import { computeStreak } from './streak';

type Records = Readonly<Record<DateKey, DayRecord>>;

/** Mois terminés (avant `currentMonth`) où au moins un jour a été joué, du plus récent au plus ancien. */
export function archivedMonths(records: Records, currentMonth: MonthKey): MonthKey[] {
  const months = new Set(Object.keys(records).map(monthOf));
  return [...months]
    .filter((m) => m < currentMonth)
    .sort()
    .reverse();
}

/** Meilleure série réalisée À L'INTÉRIEUR du mois. */
export function bestStreakInMonth(records: Records, month: MonthKey): number {
  const inMonth = Object.fromEntries(
    Object.entries(records).filter(([date]) => monthOf(date) === month),
  );
  const last = datesOfMonth(month).at(-1)!;
  return computeStreak(inMonth, last).best;
}

/** Le récap du mois précédent doit-il être montré aujourd'hui ? */
export function recapToShow(
  records: Records,
  today: DateKey,
  seen: readonly MonthKey[],
): MonthKey | null {
  const previous = addMonths(monthOf(today), -1);
  const played = Object.keys(records).some((d) => monthOf(d) === previous);
  return played && !seen.includes(previous) ? previous : null;
}
