import { describe, expect, it } from 'vitest';
import { buildChests, CHEST_COINS_NEEDED } from '../src/lib/core/chests';
import { buildRoad, type DayRecords } from '../src/lib/core/road';

const win = { score: 3 };
const fail = { score: 0 };

function records(
  entries: [day: number, rec: { score: number; repairedOn?: string }][],
): DayRecords {
  return Object.fromEntries(entries.map(([d, r]) => [`2026-12-${String(d).padStart(2, '0')}`, r]));
}

const chests = (recs: DayRecords, today: string) =>
  buildChests('2026-12', buildRoad('2026-12', today, recs));

describe('buildChests', () => {
  it('4 coffres par mois, après les jours 7, 14, 21, 28', () => {
    const list = chests({}, '2026-12-01');
    expect(list.map((c) => c.afterDay)).toEqual([7, 14, 21, 28]);
    expect(list.map((c) => c.id)).toEqual(['2026-12-W1', '2026-12-W2', '2026-12-W3', '2026-12-W4']);
    expect(buildChests('2027-02', buildRoad('2027-02', '2027-02-01', {}))).toHaveLength(4);
    expect(CHEST_COINS_NEEDED).toBe(5);
  });

  it('ouvert dès 5 pièces gagnées, même avant la fin de la semaine', () => {
    const recs = records([
      [1, win],
      [2, win],
      [3, win],
      [4, win],
      [5, win],
    ]);
    expect(chests(recs, '2026-12-05')[0]).toMatchObject({ status: 'open', won: 5 });
  });

  it('les pièces réparées comptent', () => {
    const recs = records([
      [1, win],
      [2, win],
      [3, win],
      [4, win],
      [5, { score: 4, repairedOn: '2026-12-08' }],
    ]);
    expect(chests(recs, '2026-12-08')[0]?.status).toBe('open');
  });

  it('en attente tant que 5 reste atteignable (réparations comprises)', () => {
    const recs = records([
      [1, fail],
      [2, fail],
      [3, win],
    ]);
    expect(chests(recs, '2026-12-04')[0]).toMatchObject({ status: 'pending', won: 1 });
    // Semaine finie, 3 gagnées, 4 pièces encore réparables → toujours possible.
    const full = records([
      [1, win],
      [2, win],
      [3, win],
      [4, fail],
      [5, fail],
      [6, fail],
      [7, fail],
    ]);
    expect(chests(full, '2026-12-08')[0]?.status).toBe('pending');
  });

  it('perdu quand 5 n’est plus atteignable', () => {
    // 3 pièces perdues (délai de réparation dépassé) → max 4.
    const recs = {
      ...records([
        [4, win],
        [5, win],
        [6, win],
        [7, win],
      ]),
      '2026-11-30': fail, // joueur déjà là avant décembre : les jours 1–3 comptent
    };
    expect(chests(recs, '2026-12-11')[0]).toMatchObject({ status: 'lost', won: 4 });
    expect(chests(recs, '2026-12-10')[0]?.status).toBe('pending'); // le 3 est encore réparable
  });
});
