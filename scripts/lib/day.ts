import { dayOfMonth, monthOf, type DateKey } from '../../src/lib/core/dates';
import {
  drawTheme,
  scheduleProblems,
  THEME_NAMES,
  type ThemeId,
  type ThemeSchedule,
} from '../../src/lib/core/themes';

export type Difficulty = 'facile' | 'moyen' | 'pointu';

/** SPEC §3 : jours 1–10 facile, 11–20 moyen, 21+ plus pointu. */
export function difficultyOf(date: DateKey): Difficulty {
  const day = dayOfMonth(date);
  if (day <= 10) return 'facile';
  return day <= 20 ? 'moyen' : 'pointu';
}

/** Calendrier lu depuis themes.json ; erreur lisible s'il est invalide. */
export function parseSchedule(data: unknown): ThemeSchedule {
  const problems = scheduleProblems(data);
  if (problems.length > 0) throw new Error(`themes.json invalide : ${problems.join(' ; ')}`);
  return data as ThemeSchedule;
}

export interface DayPlan {
  date: DateKey;
  day: number;
  theme: ThemeId;
  themeName: string;
  difficulty: Difficulty;
  /** Calendrier à réécrire si le thème vient d'être tiré au sort, sinon null. */
  newSchedule: ThemeSchedule | null;
}

/** Thème et paramètres du jour ; tire le thème au sort si le mois n'en a pas. */
export function planDay(
  schedule: ThemeSchedule,
  date: DateKey,
  random: () => number = Math.random,
): DayPlan {
  const month = monthOf(date);
  const existing = schedule[month];
  const theme = existing ?? drawTheme(schedule, month, random);
  return {
    date,
    day: dayOfMonth(date),
    theme,
    themeName: THEME_NAMES[theme],
    difficulty: difficultyOf(date),
    newSchedule: existing ? null : { ...schedule, [month]: theme },
  };
}
