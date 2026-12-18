/**
 * Préférences de CET appareil, hors progression (clé séparée : le format de la
 * progression ne change pas). Toute valeur illisible revient aux valeurs par défaut.
 */
import { z } from 'zod';
import type { KeyValueStorage } from './progress';

export const PREFS_KEY = 'coco:prefs';

const prefsSchema = z.object({ sounds: z.boolean().catch(true) });

export type Prefs = z.infer<typeof prefsSchema>;

export function loadPrefs(storage: KeyValueStorage): Prefs {
  try {
    const parsed = prefsSchema.safeParse(JSON.parse(storage.getItem(PREFS_KEY) ?? '{}'));
    return parsed.success ? parsed.data : { sounds: true };
  } catch {
    return { sounds: true };
  }
}

export function savePrefs(storage: KeyValueStorage, prefs: Prefs): void {
  try {
    storage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Stockage plein ou bloqué : la préférence vaut pour cette visite seulement.
  }
}
