/** Statistiques du joueur, recalculées depuis les jours joués (rien de stocké en plus). Pur. */
import { monthOf, type DateKey, type MonthKey } from './dates';
import { isWonRecord, type DayRecord } from './repair';
import { computeStreak } from './streak';
import type { ThemeId, ThemeSchedule } from './themes';

export type StatsRecord = DayRecord & { readonly bonus?: boolean | undefined };
type Records = Readonly<Record<DateKey, StatsRecord>>;

export const QUESTIONS_PER_DAY = 5;

export interface ThemeStat {
  theme: ThemeId;
  days: number;
  /** Taux de bonnes réponses 0–1. */
  rate: number;
}

export interface MonthStat {
  month: MonthKey;
  days: number;
  won: number;
  rate: number;
}

export interface Stats {
  days: number;
  won: number;
  perfect: number;
  bonus: number;
  repaired: number;
  rate: number;
  bestStreak: number;
  months: MonthStat[];
  themes: ThemeStat[];
  bestMonth: MonthStat | null;
}

const rateOf = (scores: number[]) =>
  scores.length ? scores.reduce((a, b) => a + b, 0) / (scores.length * QUESTIONS_PER_DAY) : 0;

function byMonth(records: Records): MonthStat[] {
  const groups = new Map<MonthKey, StatsRecord[]>();
  for (const [date, r] of Object.entries(records)) {
    const month = monthOf(date);
    groups.set(month, [...(groups.get(month) ?? []), r]);
  }
  return [...groups.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, list]) => ({
      month,
      days: list.length,
      won: list.filter((r) => isWonRecord(r)).length,
      rate: rateOf(list.map((r) => r.score)),
    }));
}

function byTheme(months: MonthStat[], schedule: ThemeSchedule): ThemeStat[] {
  const groups = new Map<ThemeId, { days: number; points: number }>();
  for (const m of months) {
    const theme = schedule[m.month];
    if (!theme) continue;
    const g = groups.get(theme) ?? { days: 0, points: 0 };
    groups.set(theme, { days: g.days + m.days, points: g.points + m.rate * m.days });
  }
  return [...groups.entries()]
    .map(([theme, g]) => ({ theme, days: g.days, rate: g.points / g.days }))
    .sort((a, b) => b.rate - a.rate);
}

export function computeStats(records: Records, schedule: ThemeSchedule, today: DateKey): Stats {
  const list = Object.values(records);
  const months = byMonth(records);
  const bestMonth = months.reduce<MonthStat | null>(
    (best, m) =>
      !best || m.won > best.won || (m.won === best.won && m.rate > best.rate) ? m : best,
    null,
  );
  return {
    days: list.length,
    won: list.filter((r) => isWonRecord(r)).length,
    perfect: list.filter((r) => r.score === QUESTIONS_PER_DAY).length,
    bonus: list.filter((r) => r.bonus === true).length,
    repaired: list.filter((r) => r.repairedOn !== undefined).length,
    rate: rateOf(list.map((r) => r.score)),
    bestStreak: computeStreak(records, today).best,
    months,
    themes: byTheme(months, schedule),
    bestMonth,
  };
}
