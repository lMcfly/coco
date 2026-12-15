import { describe, expect, it } from 'vitest';
import { archivedMonths, bestStreakInMonth, recapToShow } from '../src/lib/core/archive';

const W = { score: 4 };
const records = {
  '2026-10-30': W,
  '2026-11-01': W,
  '2026-11-02': W,
  '2026-11-03': W,
  '2026-11-10': W,
  '2026-11-30': W,
  '2026-12-01': W,
  '2026-12-02': W,
};

describe('archives', () => {
  it('mois terminés joués, du plus récent au plus ancien', () => {
    expect(archivedMonths(records, '2026-12')).toEqual(['2026-11', '2026-10']);
    expect(archivedMonths({}, '2026-12')).toEqual([]);
  });
  it('meilleure série limitée au mois (ne déborde pas sur décembre)', () => {
    expect(bestStreakInMonth(records, '2026-11')).toBe(3);
    expect(bestStreakInMonth(records, '2027-01')).toBe(0);
  });
  it('récap du mois précédent, une seule fois', () => {
    expect(recapToShow(records, '2026-12-01', [])).toBe('2026-11');
    expect(recapToShow(records, '2026-12-20', ['2026-11'])).toBeNull();
    expect(recapToShow(records, '2027-02-01', [])).toBeNull(); // janvier pas joué
  });
});
