/**
 * Thèmes de Coco (SPEC §2) : un thème par mois, partagé, jamais deux mois d'affilée.
 * Calendrier stocké dans `public/data/themes.json` : `{ "2026-12": "finance", … }`.
 */
import { addMonths, dayOfMonth, isMonthKey, monthOf, type DateKey, type MonthKey } from './dates';

export const THEME_IDS = [
  'anglais',
  'finance',
  'culture',
  'histoire-geo',
  'francais',
  'pop',
] as const;

export type ThemeId = (typeof THEME_IDS)[number];

export const THEME_NAMES: Readonly<Record<ThemeId, string>> = {
  anglais: 'Anglais',
  finance: 'Finance – Banque',
  culture: 'Culture G',
  'histoire-geo': 'Histoire – Géo',
  francais: 'Français',
  pop: 'Pop Culture',
};

/** Niveaux d'anglais = noms des séries du mois Anglais. */
export const ENGLISH_LEVELS = ['beginner', 'intermediate', 'advanced'] as const;

export type EnglishLevel = (typeof ENGLISH_LEVELS)[number];

/** Jour du mois à partir duquel l'app rappelle de choisir le thème suivant. */
export const REMINDER_FROM_DAY = 25;

export type ThemeSchedule = Readonly<Partial<Record<MonthKey, ThemeId>>>;

export function isThemeId(value: string): value is ThemeId {
  return (THEME_IDS as readonly string[]).includes(value);
}

export function themeOf(schedule: ThemeSchedule, month: MonthKey): ThemeId | undefined {
  return schedule[month];
}

/** Thèmes autorisés pour `month` : différents des mois voisins (avant ET après). */
export function allowedThemes(schedule: ThemeSchedule, month: MonthKey): ThemeId[] {
  const neighbours = [schedule[addMonths(month, -1)], schedule[addMonths(month, 1)]];
  return THEME_IDS.filter((t) => !neighbours.includes(t));
}

/** Pourquoi `theme` ne peut pas être choisi pour `month` ; `null` si c'est possible. */
export function refusalReason(
  schedule: ThemeSchedule,
  month: MonthKey,
  theme: string,
  today: DateKey,
): string | null {
  if (!isThemeId(theme)) return `Thème inconnu : ${theme}`;
  if (month <= monthOf(today)) return `Le thème de ${month} ne peut plus être changé`;
  if (!allowedThemes(schedule, month).includes(theme)) {
    return `${THEME_NAMES[theme]} est déjà le thème d'un mois voisin (jamais deux mois d'affilée)`;
  }
  return null;
}

/** Nouveau calendrier avec `theme` pour `month` ; lève une erreur si refusé. */
export function chooseTheme(
  schedule: ThemeSchedule,
  month: MonthKey,
  theme: string,
  today: DateKey,
): ThemeSchedule {
  const reason = refusalReason(schedule, month, theme, today);
  if (reason) throw new Error(reason);
  return { ...schedule, [month]: theme as ThemeId }; // validé par refusalReason
}

/**
 * Tirage au sort parmi les thèmes autorisés (si rien n'est choisi au 1er).
 * `random` renvoie un nombre dans [0, 1) ; injectable pour les tests.
 */
export function drawTheme(
  schedule: ThemeSchedule,
  month: MonthKey,
  random: () => number = Math.random,
): ThemeId {
  // Au plus 2 voisins exclus : il reste toujours au moins 4 thèmes.
  const allowed = allowedThemes(schedule, month);
  const index = Math.min(Math.floor(random() * allowed.length), allowed.length - 1);
  return allowed[Math.max(0, index)]!;
}

/** Rappel « Choisis le thème du mois prochain » : à partir du 25, si pas encore choisi. */
export function needsNextThemeReminder(schedule: ThemeSchedule, today: DateKey): boolean {
  const next = addMonths(monthOf(today), 1);
  return dayOfMonth(today) >= REMINDER_FROM_DAY && schedule[next] === undefined;
}

/** Problèmes d'un calendrier lu depuis le JSON (vide = valide). */
export function scheduleProblems(data: unknown): string[] {
  if (typeof data !== 'object' || data === null || Array.isArray(data)) {
    return ['Le calendrier doit être un objet { "AAAA-MM": "theme" }'];
  }
  const entries = Object.entries(data as Record<string, unknown>);
  const problems: string[] = [];
  for (const [month, theme] of entries) {
    if (!isMonthKey(month)) problems.push(`Mois invalide : ${month}`);
    else if (typeof theme !== 'string' || !isThemeId(theme)) {
      problems.push(`${month} : thème inconnu ${String(theme)}`);
    } else if ((data as Record<string, unknown>)[addMonths(month, 1)] === theme) {
      problems.push(`${month} et ${addMonths(month, 1)} : même thème ${theme}`);
    }
  }
  return problems;
}

export type Season = 'winter' | 'spring' | 'summer' | 'autumn';

/** Saison d'un mois (hémisphère nord) : décor de saison léger sur la route. */
export function seasonOf(month: MonthKey): Season {
  const m = Number(month.slice(5, 7));
  if (m === 12 || m <= 2) return 'winter';
  if (m <= 5) return 'spring';
  if (m <= 8) return 'summer';
  return 'autumn';
}
