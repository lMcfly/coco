import { describe, expect, it } from 'vitest';
import { fromBase64Url, toBase64Url } from '../src/lib/core/b64';
import {
  encodeRank,
  findRank,
  rankCardOf,
  ranking,
  upsertFriend,
  type RankCard,
} from '../src/lib/core/ranking';

const at = '2026-12-18T19:00:00.000Z';
const card = (name: string, points: number, coins = 0, day = '2026-12-18'): RankCard => ({
  name,
  month: '2026-12',
  points,
  coins,
  streak: 1,
  at: day,
});

describe('rankCardOf', () => {
  it('compte les points et pièces du mois seulement', () => {
    const records = {
      '2026-11-30': { score: 5, playedAt: at },
      '2026-12-16': { score: 4, playedAt: at },
      '2026-12-17': { score: 1, playedAt: at },
      '2026-12-18': { score: 3, playedAt: at },
    };
    expect(rankCardOf('Léa', records, '2026-12-18')).toEqual({
      name: 'Léa',
      month: '2026-12',
      points: 8,
      coins: 2,
      streak: 1,
      at: '2026-12-18',
    });
  });
});

describe('encodeRank / findRank', () => {
  it('aller-retour dans un message, accents compris', () => {
    const c = card('Zoé', 42, 9);
    expect(findRank(`🪙 Défi !\n${encodeRank(c)}\nhttps://x`)).toEqual(c);
  });
  it('rejette les textes sans carte ou abîmés', () => {
    expect(findRank('rien')).toBeNull();
    expect(findRank('COCO-R1.%%%')).toBeNull();
    expect(findRank('COCO-R1.abc')).toBeNull();
    const bad = (v: unknown) => findRank('COCO-R1.' + toBase64Url(JSON.stringify(v)));
    expect(bad({ name: 'a' })).toBeNull();
    expect(bad(['', '2026-12', 1, 1, 1, '2026-12-18'])).toBeNull();
    expect(bad([1, '2026-12', 1, 1, 1, '2026-12-18'])).toBeNull();
    expect(bad(['a', 'x', 1, 1, 1, '2026-12-18'])).toBeNull();
    expect(bad(['a', 4, 1, 1, 1, '2026-12-18'])).toBeNull();
    expect(bad(['a', '2026-12', 1, 1, 1, '2026-11-18'])).toBeNull();
    expect(bad(['a', '2026-12', 1, 1, 1, 7])).toBeNull();
    expect(bad(['a', '2026-12', -1, 1, 1, '2026-12-18'])).toBeNull();
    expect(bad(['a', '2026-12', 1, 1.5, 1, '2026-12-18'])).toBeNull();
    expect(bad(['a', '2026-12', 1, 1, 99999, '2026-12-18'])).toBeNull();
  });
  it('b64 garde l’UTF-8', () => {
    expect(fromBase64Url(toBase64Url('é🪙'))).toBe('é🪙');
  });
});

describe('upsertFriend', () => {
  it('ajoute, remplace par plus récent, ignore plus ancien, limite à 5', () => {
    let f = upsertFriend([], card('Max', 10, 1, '2026-12-10'));
    f = upsertFriend(f, card('max', 20, 2, '2026-12-12'));
    expect(f).toEqual([card('max', 20, 2, '2026-12-12')]);
    expect(upsertFriend(f, card('Max', 5, 0, '2026-12-01'))).toEqual(f);
    for (const n of ['a', 'b', 'c', 'd', 'e']) f = upsertFriend(f, card(n, 1));
    expect(f).toHaveLength(5);
  });
});

describe('ranking', () => {
  it('classe par points puis pièces, égalités au même rang, mois courant seulement', () => {
    const me = card('Moi', 30, 5);
    const rows = ranking(me, [
      card('A', 40),
      card('B', 30, 5),
      card('moi', 99),
      { ...card('Old', 99), month: '2026-11', at: '2026-11-30' },
    ]);
    expect(rows.map((r) => [r.card.name, r.rank, r.me])).toEqual([
      ['A', 1, false],
      ['Moi', 2, true],
      ['B', 2, false],
    ]);
  });
});
