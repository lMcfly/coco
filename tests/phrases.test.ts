import { describe, expect, it } from 'vitest';
import {
  COMFORT_MARKERS,
  PHRASES,
  pickPhrase,
  TEASING_CATEGORIES,
  type PhraseCategory,
} from '../src/lib/ui/coco/phrases';

describe('phrases de Coco', () => {
  const categories = Object.keys(PHRASES) as PhraseCategory[];

  it('chaque catégorie a au moins 2 phrases courtes', () => {
    for (const c of categories) {
      expect(PHRASES[c].length, c).toBeGreaterThanOrEqual(2);
      for (const p of PHRASES[c]) expect(p.length, p).toBeLessThanOrEqual(100);
    }
  });

  it('chaque pique finit par rassurer (tqt, c’est ok, abandonne pas…)', () => {
    for (const c of TEASING_CATEGORIES) {
      for (const p of PHRASES[c]) {
        const lower = p.toLowerCase();
        expect(
          COMFORT_MARKERS.some((m) => lower.includes(m)),
          p,
        ).toBe(true);
      }
    }
  });

  it('jamais blessant', () => {
    const all = categories
      .flatMap((c) => [...PHRASES[c]])
      .join(' ')
      .toLowerCase();
    for (const word of ['nul', 'honte', 'dommage', 'échec', 'décevant', 'idiot', 'bête']) {
      expect(all).not.toContain(word);
    }
  });

  it('déterministe et varié', () => {
    expect(pickPhrase('today', '2026-12-15')).toBe(pickPhrase('today', '2026-12-15'));
    const seen = new Set(
      Array.from({ length: 31 }, (_, i) => pickPhrase('today', `2026-12-${i + 1}`)),
    );
    expect(seen.size).toBeGreaterThanOrEqual(4);
    for (const p of seen) expect(PHRASES.today).toContain(p);
  });
});
