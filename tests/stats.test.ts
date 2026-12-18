import { describe, expect, it } from 'vitest';
import { seasonOf } from '../src/lib/core/themes';
import { ACHIEVEMENTS, newlyUnlocked, unlockedIds } from '../src/lib/core/achievements';
import { isSunday, learnedItems, missedItems, pickBonus } from '../src/lib/core/learn';
import { computeStats } from '../src/lib/core/stats';

const records = {
  '2026-11-29': { score: 5 },
  '2026-11-30': { score: 2 },
  '2026-12-01': { score: 4, bonus: true },
  '2026-12-02': { score: 3 },
  '2026-12-03': { score: 1, repairedOn: '2026-12-05' },
};
const schedule = { '2026-11': 'pop', '2026-12': 'finance' } as const;

describe('statistiques', () => {
  it('totaux, taux et séries', () => {
    const s = computeStats(records, schedule, '2026-12-05');
    expect(s).toMatchObject({ days: 5, won: 3, perfect: 1, bonus: 1, repaired: 1, bestStreak: 2 });
    expect(s.rate).toBeCloseTo(15 / 25);
  });
  it('par mois et par thème (meilleur thème d’abord)', () => {
    const s = computeStats(records, schedule, '2026-12-05');
    expect(s.months.map((m) => [m.month, m.days, m.won])).toEqual([
      ['2026-11', 2, 1],
      ['2026-12', 3, 2],
    ]);
    expect(s.themes.map((t) => t.theme)).toEqual(['pop', 'finance']);
    expect(s.bestMonth?.month).toBe('2026-12');
  });
  it('à égalité de pièces, le meilleur taux gagne ; mois sans thème ignoré', () => {
    const s = computeStats(
      { '2026-10-01': { score: 3 }, '2026-11-01': { score: 5 } },
      {},
      '2026-11-02',
    );
    expect(s.bestMonth?.month).toBe('2026-11');
    expect(s.themes).toEqual([]);
    const keep = computeStats(
      { '2026-10-01': { score: 5 }, '2026-11-01': { score: 3 } },
      {},
      '2026-11-02',
    );
    expect(keep.bestMonth?.month).toBe('2026-10');
  });
  it('aucun jour', () => {
    const s = computeStats({}, {}, '2026-12-05');
    expect(s).toMatchObject({ days: 0, rate: 0, bestMonth: null, months: [] });
  });
});

describe('succès', () => {
  it('débloqués et nouveaux', () => {
    const s = computeStats(records, schedule, '2026-12-05');
    const ids = unlockedIds(s, { chests: 4 });
    expect(unlockedIds(s, { chests: 0, champion: 1 })).toContain('champion');
    expect(unlockedIds(s, { chests: 0, survival: 10 })).toContain('survivor');
    expect(ids).toEqual(expect.arrayContaining(['first', 'perfect-1', 'chests-4', 'repair']));
    expect(ids).not.toContain('streak-7');
    expect(newlyUnlocked(ids, ['first'])).not.toContain('first');
  });
  it('avancement partiel borné à 1', () => {
    const s = computeStats(records, schedule, '2026-12-05');
    for (const a of ACHIEVEMENTS) {
      const v = a.progress(s, { chests: 10 });
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThanOrEqual(1);
    }
    expect(ACHIEVEMENTS.find((a) => a.id === 'month-20')?.progress(s, { chests: 0 })).toBeCloseTo(
      2 / 20,
    );
    expect(
      ACHIEVEMENTS.find((a) => a.id === 'month-20')?.progress(computeStats({}, {}, '2026-12-01'), {
        chests: 0,
      }),
    ).toBe(0);
  });
});

describe('révision et carnet', () => {
  const q = (answer: number) => ({
    question: `q${answer}`,
    choices: ['a', 'b', 'c', 'd'],
    answer,
    explanation: 'e',
  });
  const days = [
    { date: '2026-12-01', questions: [q(0), q(1)], picks: [0, 2] },
    { date: '2026-12-02', questions: [q(3)] },
    { date: '2026-12-03', questions: [q(2), q(2)], picks: [1] },
  ];
  it('carnet : récent d’abord, juste / raté / inconnu', () => {
    expect(learnedItems(days).map((i) => [i.date, i.index, i.ok])).toEqual([
      ['2026-12-03', 0, false],
      ['2026-12-03', 1, null],
      ['2026-12-02', 0, null],
      ['2026-12-01', 0, true],
      ['2026-12-01', 1, false],
    ]);
  });
  it('révision : seulement les ratées, limitées', () => {
    expect(missedItems(days).map((i) => i.date)).toEqual(['2026-12-03', '2026-12-01']);
    expect(missedItems(days, 1)).toHaveLength(1);
  });
});

describe('bonus du dimanche', () => {
  const q = (answer: number) => ({
    question: `q${answer}`,
    choices: ['a', 'b', 'c', 'd'],
    answer,
    explanation: 'e',
  });
  it('préfère une question ratée, stable pour un même jour', () => {
    const days = [{ date: '2026-12-14', questions: [q(0), q(1)], picks: [0, 3] }];
    expect(pickBonus(days, '2026-12-20')?.ok).toBe(false);
    expect(pickBonus(days, '2026-12-20')).toEqual(pickBonus(days, '2026-12-20'));
  });
  it('sinon n’importe quelle question ; rien si aucun jour', () => {
    const days = [{ date: '2026-12-14', questions: [q(0), q(1)], picks: [0, 1] }];
    expect(pickBonus(days, 'x')?.ok).toBe(true);
    expect(pickBonus([], 'x')).toBeNull();
  });
});

describe('isSunday', () => {
  it('reconnaît le dimanche', () => {
    expect(isSunday('2026-12-20')).toBe(true);
    expect(isSunday('2026-12-19')).toBe(false);
  });
});

describe('seasonOf', () => {
  it('saisons de l’hémisphère nord', () => {
    expect(['2026-12', '2027-01', '2027-02'].map(seasonOf)).toEqual(['winter', 'winter', 'winter']);
    expect(['2027-03', '2027-05'].map(seasonOf)).toEqual(['spring', 'spring']);
    expect(['2027-06', '2027-08'].map(seasonOf)).toEqual(['summer', 'summer']);
    expect(['2027-09', '2027-11'].map(seasonOf)).toEqual(['autumn', 'autumn']);
  });
});
