/** Les 6 thèmes de Coco (SPEC §2). La logique de choix arrive à l'étape 1.6. */
export const THEME_IDS = [
  'anglais',
  'finance',
  'culture',
  'histoire-geo',
  'francais',
  'pop',
] as const;

export type ThemeId = (typeof THEME_IDS)[number];

/** Niveaux d'anglais = noms des séries du mois Anglais. */
export const ENGLISH_LEVELS = ['beginner', 'intermediate', 'advanced'] as const;

export type EnglishLevel = (typeof ENGLISH_LEVELS)[number];

export function isThemeId(value: string): value is ThemeId {
  return (THEME_IDS as readonly string[]).includes(value);
}
