/**
 * Préférences de CET appareil, hors progression (clé séparée : le format de la
 * progression ne change pas). Toute valeur illisible revient à sa valeur par défaut.
 */
import { z } from 'zod';
import { SKIN_IDS } from '../core/skins';
import type { KeyValueStorage } from './progress';

export const PREFS_KEY = 'coco:prefs';
/** Version de l'icône de l'app ; +1 quand l'icône change (guide de mise à jour iPhone). */
export const ICON_VERSION = 2;

const prefsSchema = z.object({
  sounds: z.boolean().catch(true),
  /** Dernière version d'icône installée ou déjà proposée sur cet appareil. */
  icon: z.number().int().catch(0),
  /** Succès déjà fêtés sur cet appareil. */
  achievements: z.array(z.string()).catch([]),
  /** Taille du texte (Réglages). */
  text: z.enum(['normal', 'large', 'xlarge']).catch('normal'),
  /** Ambiance de couleur choisie (débloquée par les succès). */
  skin: z.enum(SKIN_IDS).catch('theme'),
  /** Dernier jour où l'installation a été proposée (Android). */
  installAsked: z.string().catch(''),
  /** Lundi du dernier bilan de semaine montré. */
  weekSeen: z.string().catch(''),
  /** Mode survie : record, dernier jour joué, dernier score. */
  survival: z
    .object({
      best: z.number().int().min(0),
      lastDay: z.string(),
      lastScore: z.number().int().min(0),
    })
    .catch({ best: 0, lastDay: '', lastScore: 0 }),
  /** Cartes de classement des amis (lues dans leurs messages de défi). */
  friends: z
    .array(
      z.object({
        name: z.string(),
        month: z.string(),
        points: z.number(),
        coins: z.number(),
        streak: z.number(),
        at: z.string(),
        week: z.number().catch(0),
      }),
    )
    .catch([]),
});

export type Prefs = z.infer<typeof prefsSchema>;

const DEFAULTS: Prefs = {
  sounds: true,
  icon: 0,
  achievements: [],
  text: 'normal',
  skin: 'theme',
  installAsked: '',
  weekSeen: '',
  survival: { best: 0, lastDay: '', lastScore: 0 },
  friends: [],
};

export function loadPrefs(storage: KeyValueStorage): Prefs {
  try {
    const parsed = prefsSchema.safeParse(JSON.parse(storage.getItem(PREFS_KEY) ?? '{}'));
    return parsed.success ? parsed.data : { ...DEFAULTS };
  } catch {
    return { ...DEFAULTS };
  }
}

/** Modifie une partie des préférences (le reste est conservé). */
export function updatePrefs(storage: KeyValueStorage, patch: Partial<Prefs>): Prefs {
  const prefs = { ...loadPrefs(storage), ...patch };
  try {
    storage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Stockage plein ou bloqué : la préférence vaut pour cette visite seulement.
  }
  return prefs;
}
