import { describe, expect, it } from 'vitest';
import { EGG_GAP, EGG_LINES, EGG_TAPS, isEgg, nextTap, NO_STREAK } from '../src/lib/core/egg';

describe('easter egg de Coco', () => {
  it('compte les touches rapprochées', () => {
    let s = NO_STREAK;
    for (let i = 0; i < EGG_TAPS; i++) s = nextTap(s, 1000 + i * 300);
    expect(s.count).toBe(EGG_TAPS);
    expect(isEgg(s)).toBe(true);
  });

  it('repart de 1 après une pause', () => {
    const s = nextTap({ count: 9, last: 0 }, EGG_GAP + 1);
    expect(s).toEqual({ count: 1, last: EGG_GAP + 1 });
    expect(isEgg(s)).toBe(false);
  });

  it('ne se redéclenche pas au-delà du seuil', () => {
    expect(isEgg(nextTap({ count: EGG_TAPS, last: 0 }, 100))).toBe(false);
  });

  it('finit par la menace', () => {
    expect(EGG_LINES.at(-1)).toContain('ne refais plus');
  });
});
