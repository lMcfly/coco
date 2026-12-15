import type { Coin } from '../../core/road';

export type Metal = 'gold' | 'bronze' | 'silver';

/** Métal d'une pièce : or (gagnée / du jour), bronze (fissurée), argent (à venir, perdue). */
export function metalOf(coin: Coin): Metal {
  if (coin.status === 'won' || coin.status === 'today') return 'gold';
  if (coin.status === 'failed' || coin.status === 'missed') return 'bronze';
  return 'silver';
}

/** Teintes : reflet, face, ombre de face, tranche, contour. */
export const PALETTE = {
  gold: ['#fff6c2', '#ffd23f', '#e39a10', '#9a5c06', '#b8730a'],
  bronze: ['#f6dfb2', '#d9a65e', '#a8743a', '#5e3f1c', '#86592a'],
  silver: ['#ffffff', '#d5d7de', '#9fa3b0', '#5d616d', '#80848f'],
} as const;

const LABELS = {
  locked: 'à venir',
  today: 'pièce du jour',
  won: 'gagnée',
  failed: 'fissurée',
  missed: 'fissurée (manquée)',
  lost: 'perdue',
  off: 'avant ton arrivée',
} as const;

/** Libellé lu par VoiceOver / TalkBack. */
export function coinLabel(coin: Coin): string {
  return (
    `${coin.day} : ${LABELS[coin.status]}${coin.repaired ? ', réparée' : ''}` +
    (coin.repairable ? ', touche pour réparer' : '')
  );
}
