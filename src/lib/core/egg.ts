/**
 * Easter egg : toucher Coco trop souvent d'affilée le met (vraiment) de mauvaise humeur.
 * Logique pure : compte des touches rapprochées, et ce que Coco dit ensuite.
 */

/** Touches d'affilée qui déclenchent la colère de Coco. */
export const EGG_TAPS = 15;
/** Écart max (ms) entre deux touches pour rester « d'affilée ». */
export const EGG_GAP = 800;

export type TapStreak = { count: number; last: number };
export const NO_STREAK: TapStreak = { count: 0, last: -Infinity };

/** Nouvelle série après une touche à l'instant `now` (ms). */
export function nextTap(prev: TapStreak, now: number): TapStreak {
  const count = now - prev.last <= EGG_GAP ? prev.count + 1 : 1;
  return { count, last: now };
}

/** Vrai quand la touche atteint exactement le seuil (une seule fois par série). */
export function isEgg(streak: TapStreak): boolean {
  return streak.count === EGG_TAPS;
}

/** Ce que Coco dit, ligne par ligne ; la dernière est la menace. */
export const EGG_LINES = [
  '* …',
  '* tu sais combien de fois tu viens de me toucher ?',
  '* quinze. j’ai compté.',
  '* je suis une pièce. pas un bouton.',
  '* ne refais plus jamais ça.',
] as const;

/** Phrase de Coco une fois revenu à la normale. */
export const EGG_AFTER = 'Hé hé… je plaisantais. Enfin, presque. 🙂';
