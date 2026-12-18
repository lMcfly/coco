/**
 * Migrations du format de progression. Pour passer de la version N à N+1 :
 * ajouter `MIGRATIONS[N] = (data) => donnéesEnVersionN+1`, monter CURRENT_VERSION,
 * et un test qui part d'un vrai exemple en version N.
 */
type Migration = (data: Record<string, unknown>) => Record<string, unknown>;

export const MIGRATIONS: Readonly<Record<number, Migration>> = {
  // 1 → 2 : ajout de `recapsSeen` (récaps de fin de mois déjà montrés).
  1: (data) => ({ ...data, version: 2, recapsSeen: [] }),
  // 2 → 3 : champs facultatifs `picks` et `bonus` sur les jours (rien à convertir).
  2: (data) => ({ ...data, version: 3 }),
  // 3 → 4 : champ facultatif `joker` sur les jours (rien à convertir).
  3: (data) => ({ ...data, version: 4 }),
};

/** Applique les migrations successives jusqu'à `target`. Données sans version : inchangées. */
export function migrateToCurrent(
  data: unknown,
  target: number,
  migrations: Readonly<Record<number, Migration>> = MIGRATIONS,
): unknown {
  if (typeof data !== 'object' || data === null) return data;
  let current = data as Record<string, unknown>;
  while (typeof current.version === 'number' && current.version < target) {
    const step = migrations[current.version];
    if (!step) throw new Error(`Aucune migration depuis la version ${current.version}`);
    current = step(current);
  }
  return current;
}
