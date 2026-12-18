/**
 * Classement entre amis, sans serveur : chaque joueur glisse dans son message de défi une
 * « carte » (nom, points du mois, pièces, série) codée en `COCO-R1.…`. L'ami colle le message,
 * l'app retrouve la carte et classe tout le monde pour le mois. Pur.
 */
import { fromBase64Url, toBase64Url } from './b64';
import {
  addDays,
  daysInMonth,
  isDateKey,
  isMonthKey,
  monthOf,
  type DateKey,
  type MonthKey,
} from './dates';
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
  /** Bonnes réponses de la semaine (lundi → `at`). */
  week: number;
};

export type RankPeriod = 'week' | 'month';

export type RankRow = { card: RankCard; me: boolean; rank: number };

export const RANK_PREFIX = 'COCO-R1.';
const RANK_PATTERN = /COCO-R1\.([A-Za-z0-9_-]+)/;
/** Cartes gardées (une par ami et par mois : le mois passé sert au champion). */
const MAX_CARDS = 12;

/** Lundi de la semaine de cette date. */
export function mondayOf(date: DateKey): DateKey {
  return addDays(date, -((new Date(`${date}T12:00:00Z`).getUTCDay() + 6) % 7));
}

export function rankCardOf(name: string, records: DayRecords, today: DateKey): RankCard {
  const month = monthOf(today);
  const days = Object.entries(records).filter(([date]) => monthOf(date) === month);
  const points = days.reduce((sum, [, r]) => sum + r.score, 0);
  const coins = days.filter(([, r]) => isWonRecord(r)).length;
  const monday = mondayOf(today);
  const week = Object.entries(records)
    .filter(([date]) => date >= monday && date <= today)
    .reduce((sum, [, r]) => sum + r.score, 0);
  const streak = computeStreak(records, today).current;
  return { name, month, points, coins, streak, at: today, week };
}

export function encodeRank(c: RankCard): string {
  return (
    RANK_PREFIX +
    toBase64Url(JSON.stringify([c.name, c.month, c.points, c.coins, c.streak, c.at, c.week]))
  );
}

const isCount = (n: unknown): n is number =>
  Number.isInteger(n) && (n as number) >= 0 && (n as number) < 10000;

function toCard(raw: unknown): RankCard | null {
  if (!Array.isArray(raw) || raw.length < 6 || raw.length > 7) return null;
  const [name, month, points, coins, streak, at, week = 0] = raw as unknown[];
  if (typeof name !== 'string' || !name.trim() || name.length > 30) return null;
  if (typeof month !== 'string' || !isMonthKey(month)) return null;
  if (typeof at !== 'string' || !isDateKey(at) || monthOf(at) !== month) return null;
  if (![points, coins, streak, week].every(isCount)) return null;
  return {
    name: name.trim(),
    month,
    points: points as number,
    coins: coins as number,
    streak: streak as number,
    at,
    week: week as number,
  };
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

/** Ajoute ou met à jour un ami (même nom et même mois → la carte la plus récente gagne). */
export function upsertFriend(friends: readonly RankCard[], card: RankCard): RankCard[] {
  const old = friends.find((f) => sameName(f.name, card.name) && f.month === card.month);
  if (old && old.at > card.at) return [...friends];
  const others = friends.filter((f) => f !== old);
  return [card, ...others].slice(0, MAX_CARDS);
}

/** Valeur classée : points de la semaine ou du mois. */
export const scoreOf = (c: RankCard, period: RankPeriod): number =>
  period === 'week' ? c.week : c.points;

function samePeriod(a: RankCard, b: RankCard, period: RankPeriod): boolean {
  return period === 'week' ? mondayOf(a.at) === mondayOf(b.at) : a.month === b.month;
}

/** Classement : points (semaine ou mois), puis pièces ; à égalité, même rang. */
export function ranking(
  me: RankCard,
  friends: readonly RankCard[],
  period: RankPeriod = 'month',
): RankRow[] {
  const cards = [
    { card: me, me: true },
    ...friends
      .filter((f) => samePeriod(f, me, period) && !sameName(f.name, me.name))
      .map((card) => ({ card, me: false })),
  ];
  const key = (c: RankCard) => scoreOf(c, period) * 1000 + c.coins;
  cards.sort((a, b) => key(b.card) - key(a.card));
  return cards.map((row, i) => {
    const prev = cards[i - 1];
    const tie = prev !== undefined && key(prev.card) === key(row.card);
    return { ...row, rank: tie ? i : i + 1 };
  });
}

/** Champion d'un mois passé (au moins un ami connu ce mois-là), sinon null. */
export function championOf(
  month: MonthKey,
  name: string,
  records: DayRecords,
  friends: readonly RankCard[],
): RankRow | null {
  const me = rankCardOf(name, records, `${month}-${String(daysInMonth(month)).padStart(2, '0')}`);
  const rows = ranking(me, friends);
  return rows.length > 1 ? (rows[0] as RankRow) : null;
}

/** Mois passés terminés en tête (succès « Champion du mois »). */
export function championMonths(
  name: string,
  records: DayRecords,
  friends: readonly RankCard[],
  today: DateKey,
): MonthKey[] {
  const months = [...new Set(friends.map((f) => f.month))].filter((m) => m < monthOf(today));
  return months.filter((m) => championOf(m, name, records, friends)?.me === true);
}

/** Amis qui étaient devant moi et sont maintenant derrière (pour fêter le dépassement). */
export function overtaken(before: readonly RankRow[], after: readonly RankRow[]): string[] {
  const rankOfMe = (rows: readonly RankRow[]) => rows.find((r) => r.me)?.rank ?? 0;
  const was = rankOfMe(before);
  const now = rankOfMe(after);
  return before
    .filter((r) => !r.me && r.rank < was)
    .filter((r) => (after.find((a) => a.card.name === r.card.name)?.rank ?? 0) > now)
    .map((r) => r.card.name);
}
