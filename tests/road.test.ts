import { describe, expect, it } from 'vitest';
import {
  buildRoad,
  coinStatus,
  firstDay,
  monthScore,
  todayCoin,
  type DayRecords,
} from '../src/lib/core/road';

const TODAY = '2026-12-15';

describe('coinStatus', () => {
  it.each([
    ['2026-12-16', undefined, 'locked'],
    ['2026-12-16', { score: 5 }, 'locked'], // donnée incohérente (horloge) : reste à venir
    [TODAY, undefined, 'today'],
    [TODAY, { score: 4 }, 'won'],
    [TODAY, { score: 2 }, 'failed'],
    ['2026-12-14', undefined, 'missed'],
    ['2026-12-14', { score: 0 }, 'failed'],
    ['2026-12-08', undefined, 'missed'], // J+7 : encore fissurée
    ['2026-12-07', undefined, 'lost'], // J+8 : perdue
    ['2026-12-07', { score: 1 }, 'lost'],
    ['2026-12-01', { score: 3 }, 'won'], // gagnée reste gagnée
    ['2026-12-01', { score: 4, repairedOn: '2026-12-05' }, 'won'],
  ] as const)('%s %j → %s', (date, record, status) => {
    expect(coinStatus(date, TODAY, record)).toBe(status);
  });
});

describe('buildRoad', () => {
  const records: DayRecords = {
    '2026-12-01': { score: 5 },
    '2026-12-02': { score: 1 },
    '2026-12-09': { score: 2 },
    '2026-12-10': { score: 3, repairedOn: '2026-12-12' },
    '2026-12-14': { score: 4 },
  };
  const road = buildRoad('2026-12', TODAY, records);

  it('une pièce par jour du mois', () => {
    expect(road).toHaveLength(31);
    expect(buildRoad('2027-02', TODAY, {})).toHaveLength(28);
    expect(road.map((c) => c.day)).toEqual(Array.from({ length: 31 }, (_, i) => i + 1));
  });

  it('statuts, réparations et pièces réparables', () => {
    const at = (day: number) => road[day - 1]!;
    expect(at(1)).toMatchObject({ status: 'won', repaired: false, repairable: false });
    expect(at(2)).toMatchObject({ status: 'lost', repairable: false });
    expect(at(7)).toMatchObject({ status: 'lost' });
    expect(at(8)).toMatchObject({ status: 'missed', repairable: true });
    expect(at(9)).toMatchObject({ status: 'failed', repairable: true });
    expect(at(10)).toMatchObject({ status: 'won', repaired: true, repairable: false });
    expect(at(14)).toMatchObject({ status: 'won', repaired: false });
    expect(at(15)).toMatchObject({ status: 'today', repairable: false });
    expect(at(31)).toMatchObject({ status: 'locked', repairable: false });
  });

  it('todayCoin', () => {
    expect(todayCoin(road, TODAY)?.status).toBe('today');
    expect(todayCoin(road, '2027-01-01')).toBeUndefined();
  });

  it('changement de mois : le 1er manqué reste réparable', () => {
    const jan = buildRoad('2027-01', '2027-01-02', { '2026-12-31': { score: 4 } });
    expect(jan[0]?.status).toBe('missed');
    expect(jan[1]?.status).toBe('today');
  });
});

describe('arrivée du joueur (jours « off »)', () => {
  it('firstDay', () => {
    expect(firstDay({}, TODAY)).toBe(TODAY);
    expect(firstDay({ '2026-12-10': { score: 1 }, '2026-12-12': { score: 5 } }, TODAY)).toBe(
      '2026-12-10',
    );
    expect(firstDay({ '2026-12-20': { score: 5 } }, TODAY)).toBe(TODAY); // horloge incohérente
  });
  it('nouveau joueur : les jours d’avant sont neutres, non comptés, non réparables', () => {
    const road = buildRoad('2026-12', TODAY, {});
    expect(road[13]).toMatchObject({ status: 'off', repairable: false });
    expect(road[14]?.status).toBe('today');
    expect(monthScore(road)).toEqual({ won: 0, elapsed: 0 });
  });
  it('joueur arrivé le 10 : avant le 10 neutre, après compté', () => {
    const road = buildRoad('2026-12', TODAY, { '2026-12-10': { score: 4 } });
    expect(road[8]?.status).toBe('off');
    expect(road[10]?.status).toBe('missed');
    expect(monthScore(road)).toEqual({ won: 1, elapsed: 5 });
  });
});

describe('monthScore', () => {
  it('aujourd’hui ne compte que s’il est joué', () => {
    const records: DayRecords = { '2026-12-01': { score: 5 }, '2026-12-02': { score: 3 } };
    expect(monthScore(buildRoad('2026-12', '2026-12-03', records))).toEqual({
      won: 2,
      elapsed: 2,
    });
    const played = { ...records, '2026-12-03': { score: 1 } };
    expect(monthScore(buildRoad('2026-12', '2026-12-03', played))).toEqual({
      won: 2,
      elapsed: 3,
    });
  });
  it('mois passé : tous les jours comptent ; mois futur : aucun', () => {
    const old = { '2026-11-01': { score: 4 } };
    expect(monthScore(buildRoad('2026-11', TODAY, old))).toEqual({ won: 1, elapsed: 30 });
    expect(monthScore(buildRoad('2027-01', TODAY, {}))).toEqual({ won: 0, elapsed: 0 });
  });
});
