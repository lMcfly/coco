import { describe, expect, it } from 'vitest';
import { computeStreak, countsForStreak } from '../src/lib/core/streak';
import type { DayRecord } from '../src/lib/core/repair';

const W = { score: 4 };
const L = { score: 1 };
const R = { score: 5, repairedOn: '2026-12-15' };
const TODAY = '2026-12-15';

/** Construit des enregistrements à partir d'une chaîne, dernier caractère = `end`. */
function days(pattern: string, end = TODAY): Record<string, DayRecord> {
  const out: Record<string, DayRecord> = {};
  const base = new Date(`${end}T12:00:00Z`);
  [...pattern].reverse().forEach((c, i) => {
    const d = new Date(base.getTime() - i * 86_400_000).toISOString().slice(0, 10);
    if (c === 'W') out[d] = W;
    if (c === 'L') out[d] = L;
    if (c === 'R') out[d] = R;
  });
  return out;
}

describe('countsForStreak', () => {
  it('gagné le jour même seulement', () => {
    expect(countsForStreak(W)).toBe(true);
    expect(countsForStreak(L)).toBe(false);
    expect(countsForStreak(R)).toBe(false);
    expect(countsForStreak(undefined)).toBe(false);
  });
});

describe('computeStreak', () => {
  it.each([
    ['', 0, 0],
    ['W', 1, 1],
    ['WWW', 3, 3],
    ['WWWL', 0, 3], // raté aujourd'hui → série cassée
    ['WWW.', 3, 3], // aujourd'hui pas encore joué → série toujours vivante
    ['WW..', 0, 2], // hier manqué → série cassée
    ['WWWWLWW', 2, 4],
    ['WWRWW', 2, 2], // réparation : ne restaure pas la série
    ['WW.WW', 2, 2], // jour manqué au milieu
  ])('« %s » → en cours %i, meilleure %i', (pattern, current, best) => {
    expect(computeStreak(days(pattern), TODAY)).toEqual({ current, best });
  });

  it('traverse le changement de mois et d’année', () => {
    const records = days('WWWWW', '2027-01-02');
    expect(computeStreak(records, '2027-01-02')).toEqual({ current: 5, best: 5 });
  });

  it('ignore les jours futurs (horloge incohérente)', () => {
    const records = { ...days('W'), '2026-12-16': W, '2026-12-17': W, '2026-12-18': W };
    expect(computeStreak(records, TODAY)).toEqual({ current: 1, best: 1 });
  });
});
