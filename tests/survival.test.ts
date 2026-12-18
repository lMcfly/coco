import { describe, expect, it } from 'vitest';
import {
  canPlaySurvival,
  EMPTY_SURVIVAL,
  recordSurvival,
  survivalDeck,
} from '../src/lib/core/survival';

describe('mode survie', () => {
  it('une partie par jour', () => {
    expect(canPlaySurvival(EMPTY_SURVIVAL, '2026-12-18')).toBe(true);
    const { record } = recordSurvival(EMPTY_SURVIVAL, '2026-12-18', 0);
    expect(canPlaySurvival(record, '2026-12-18')).toBe(false);
    expect(canPlaySurvival(record, '2026-12-19')).toBe(true);
  });
  it('garde le record', () => {
    const a = recordSurvival(EMPTY_SURVIVAL, '2026-12-18', 7);
    expect(a).toEqual({ record: { best: 7, lastDay: '2026-12-18', lastScore: 7 }, newBest: true });
    const b = recordSurvival(a.record, '2026-12-19', 3);
    expect(b).toEqual({ record: { best: 7, lastDay: '2026-12-19', lastScore: 3 }, newBest: false });
  });
  it('paquet sans doublons, stable, mélangé', () => {
    const qs = Array.from({ length: 30 }, (_, i) => ({ id: `q${i}` }));
    const deck = survivalDeck([...qs, qs[0]!], '2026-12-18');
    expect(deck).toHaveLength(30);
    expect(new Set(deck.map((q) => q.id)).size).toBe(30);
    expect(survivalDeck(qs, '2026-12-18')).toEqual(deck);
    expect(survivalDeck(qs, '2026-12-19')).not.toEqual(deck);
    expect(deck).not.toEqual(qs);
    expect(survivalDeck([], 'x')).toEqual([]);
  });
});
