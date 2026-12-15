import { describe, expect, it } from 'vitest';
import { contrastRatio, relativeLuminance } from '../src/lib/core/contrast';

describe('contrast', () => {
  it('noir sur blanc = 21', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 5);
  });
  it('est symétrique et accepte #rgb', () => {
    expect(contrastRatio('#fff', '#777')).toBeCloseTo(contrastRatio('#777777', '#ffffff'), 10);
  });
  it('couleur identique = 1', () => {
    expect(contrastRatio('#c8102e', '#c8102e')).toBe(1);
  });
  it('luminance du blanc = 1', () => {
    expect(relativeLuminance('#FFFFFF')).toBe(1);
  });
  it('refuse une couleur invalide', () => {
    expect(() => contrastRatio('red', '#fff')).toThrow(/invalide/);
  });
});
