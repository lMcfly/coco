/**
 * Coffres de la route (SPEC §5) : un coffre après chaque bloc de 7 pièces
 * (jours 1–7, 8–14, 15–21, 22–28 ; les jours 29–31 n'ont pas de coffre).
 * Ouvert dès que 5 pièces du bloc sont gagnées (réparées incluses).
 * Perdu quand ce n'est plus atteignable, même en réparant.
 */
import type { MonthKey } from './dates';
import type { Coin } from './road';

export const CHEST_EVERY = 7;
export const CHEST_COINS_NEEDED = 5;

export type ChestStatus = 'pending' | 'open' | 'lost';

export interface Chest {
  /** Identifiant stable, ex. `2026-12-W1` (sert à ne jouer l'animation qu'une fois). */
  readonly id: string;
  readonly week: number;
  /** Le coffre se place sur la route après la pièce de ce jour. */
  readonly afterDay: number;
  readonly won: number;
  readonly status: ChestStatus;
}

/** Une pièce peut-elle encore devenir gagnée ? */
function stillWinnable(coin: Coin): boolean {
  return coin.status === 'locked' || coin.status === 'today' || coin.repairable;
}

export function buildChests(month: MonthKey, road: readonly Coin[]): Chest[] {
  const weeks = Math.floor(road.length / CHEST_EVERY);
  return Array.from({ length: weeks }, (_, i) => {
    const coins = road.slice(i * CHEST_EVERY, (i + 1) * CHEST_EVERY);
    const won = coins.filter((c) => c.status === 'won').length;
    const reachable = won + coins.filter(stillWinnable).length;
    const status: ChestStatus =
      won >= CHEST_COINS_NEEDED ? 'open' : reachable >= CHEST_COINS_NEEDED ? 'pending' : 'lost';
    return { id: `${month}-W${i + 1}`, week: i + 1, afterDay: (i + 1) * CHEST_EVERY, won, status };
  });
}
