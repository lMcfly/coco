/**
 * Série (« streak ») : jours consécutifs gagnés LE JOUR MÊME (SPEC §5).
 * Une réparation rend la pièce gagnée mais ne restaure pas la série.
 * Calcul sur tous les jours enregistrés (la série traverse les mois).
 */
import {
  addDays,
  daysBetween,
  isParisTimeReached,
  minutesUntilParis,
  waitLabel,
  type DateKey,
} from './dates';
import { isWonRecord, type DayRecord } from './repair';

export interface Streak {
  /** Série en cours (toujours vivante tant que le quiz du jour n'est pas raté). */
  readonly current: number;
  /** Meilleure série de tous les temps. */
  readonly best: number;
}

type Records = Readonly<Record<DateKey, DayRecord>>;

/** Gagné le jour même (pas par réparation). */
export function countsForStreak(record: DayRecord | undefined): boolean {
  return isWonRecord(record) && record?.repairedOn === undefined;
}

/** Longueur de la série qui se termine à `end` (inclus). */
function runEndingAt(records: Records, end: DateKey): number {
  let length = 0;
  while (countsForStreak(records[addDays(end, -length)])) length++;
  return length;
}

function bestRun(records: Records, today: DateKey): number {
  const days = Object.keys(records)
    .filter((d) => daysBetween(d, today) >= 0 && countsForStreak(records[d]))
    .sort();
  let best = 0;
  let run = 0;
  days.forEach((day, i) => {
    const previous = days[i - 1];
    run = previous !== undefined && daysBetween(previous, day) === 1 ? run + 1 : 1;
    best = Math.max(best, run);
  });
  return best;
}

export function computeStreak(records: Records, today: DateKey): Streak {
  const todayRecord = records[today];
  let current: number;
  if (countsForStreak(todayRecord)) current = runEndingAt(records, today);
  else if (todayRecord && !isWonRecord(todayRecord))
    current = 0; // raté aujourd'hui
  else current = runEndingAt(records, addDays(today, -1)); // pas encore joué
  return { current, best: Math.max(current, bestRun(records, today)) };
}

/** Le soir (19 h à Paris), si une série d'au moins 2 jours n'est pas encore prolongée. */
export function streakWarning(streak: number, now: Date): string | null {
  if (streak < 2 || !isParisTimeReached(now, 19)) return null;
  const left = waitLabel(minutesUntilParis(now, 0));
  return `Ta série de ${streak} jours est en danger ! Il reste ${left} pour la sauver.`;
}
