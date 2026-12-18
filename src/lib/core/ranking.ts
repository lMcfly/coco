/**
 * Classement entre amis, sans serveur : chaque joueur glisse dans son message de défi une
 * « carte » (nom, points du mois, pièces, série) codée en `COCO-R1.…`. L'ami colle le message,
 * l'app retrouve la carte et classe tout le monde pour le mois. Pur.
 */
import { fromBase64Url, toBase64Url } from './b64';
import { isDateKey, isMonthKey, monthOf, type DateKey, type MonthKey } from './dates';
import type { DayRecords } from './road';
import { isWonRecord } from './repair';
import { computeStreak } from './streak';

export type RankCard = {
  name: string;
  month: MonthKey;
  /** Bonnes réponses du mois. */
  points: number;
  /** Pièces dorées du mois. */
  coins: number;
  streak: number;
  /** Jour où la carte a été faite. */
  at: DateKey;
};

export type RankRow = { card: RankCard; me: boolean; rank: number };

export const RANK_PREFIX = 'COCO-R1.';
const RANK_PATTERN = /COCO-R1\.([A-Za-z0-9_-]+)/;
const MAX_FRIENDS = 5;

export function rankCardOf(name: string, records: DayRecords, today: DateKey): RankCard {
  const month = monthOf(today);
  const days = Object.entries(records).filter(([date]) => monthOf(date) === month);
  const points = days.reduce((sum, [, r]) => sum + r.score, 0);
  const coins = days.filter(([, r]) => isWonRecord(r)).length;
  return { name, month, points, coins, streak: computeStreak(records, today).current, at: today };
}

export function encodeRank(c: RankCard): string {
  return (
    RANK_PREFIX + toBase64Url(JSON.stringify([c.name, c.month, c.points, c.coins, c.streak, c.at]))
  );
}

const isCount = (n: unknown): n is number =>
  Number.isInteger(n) && (n as number) >= 0 && (n as number) < 10000;

function toCard(raw: unknown): RankCard | null {
  if (!Array.isArray(raw) || raw.length !== 6) return null;
  const [name, month, points, coins, streak, at] = raw as unknown[];
  if (typeof name !== 'string' || !name.trim() || name.length > 30) return null;
  if (typeof month !== 'string' || !isMonthKey(month)) return null;
  if (typeof at !== 'string' || !isDateKey(at) || monthOf(at) !== month) return null;
  if (!isCount(points) || !isCount(coins) || !isCount(streak)) return null;
  return { name: name.trim(), month, points, coins, streak, at };
}

/** Retrouve une carte de classement dans n'importe quel texte (message de défi collé). */
export function findRank(text: string): RankCard | null {
  const code = RANK_PATTERN.exec(text)?.[1];
  if (!code) return null;
  try {
    return toCard(JSON.parse(fromBase64Url(code)));
  } catch {
    return null; // code tronqué ou abîmé
  }
}

const sameName = (a: string, b: string): boolean => a.toLowerCase() === b.toLowerCase();

/** Ajoute ou met à jour un ami (même nom → la carte la plus récente gagne). */
export function upsertFriend(friends: readonly RankCard[], card: RankCard): RankCard[] {
  const old = friends.find((f) => sameName(f.name, card.name));
  if (old && old.at > card.at) return [...friends];
  const others = friends.filter((f) => f !== old);
  return [card, ...others].slice(0, MAX_FRIENDS);
}

/** Classement du mois : points, puis pièces ; à égalité, même rang. */
export function ranking(me: RankCard, friends: readonly RankCard[]): RankRow[] {
  const cards = [
    { card: me, me: true },
    ...friends
      .filter((f) => f.month === me.month && !sameName(f.name, me.name))
      .map((card) => ({ card, me: false })),
  ];
  cards.sort((a, b) => b.card.points - a.card.points || b.card.coins - a.card.coins);
  return cards.map((row, i) => {
    const prev = cards[i - 1];
    const tie = prev && prev.card.points === row.card.points && prev.card.coins === row.card.coins;
    return { ...row, rank: tie ? i : i + 1 };
  });
}
