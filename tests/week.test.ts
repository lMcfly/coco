import { describe, expect, it } from 'vitest';
import { streakWarning } from '../src/lib/core/streak';
import { lastWeekSummary, weekLine } from '../src/lib/core/week';

const at = '2026-12-14T09:00:00.000Z';

describe('bilan de la semaine', () => {
  it('le lundi seulement, semaine jouée', () => {
    const records = {
      '2026-12-07': { score: 5, playedAt: at },
      '2026-12-09': { score: 2, playedAt: at },
      '2026-12-13': { score: 4, playedAt: at },
      '2026-12-14': { score: 3, playedAt: at },
    };
    const w = lastWeekSummary(records, '2026-12-14');
    expect(w).toEqual({ monday: '2026-12-07', played: 3, coins: 2, points: 11, perfect: 1 });
    expect(weekLine(w!)).toBe('2/7 pièces · 11 points · 1 sans-faute ✨');
    expect(weekLine({ ...w!, perfect: 0 })).toBe('2/7 pièces · 11 points');
    expect(lastWeekSummary(records, '2026-12-15')).toBeNull();
    expect(lastWeekSummary({}, '2026-12-14')).toBeNull();
  });
});

describe('série en danger', () => {
  it('le soir, série ≥ 2', () => {
    const evening = new Date('2026-12-18T20:30:00Z'); // 21 h 30 à Paris
    expect(streakWarning(5, evening)).toBe(
      'Ta série de 5 jours est en danger ! Il reste 2 h 30 pour la sauver.',
    );
    expect(streakWarning(1, evening)).toBeNull();
    expect(streakWarning(5, new Date('2026-12-18T10:00:00Z'))).toBeNull();
  });
});
