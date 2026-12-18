import { describe, expect, it } from 'vitest';
import { activeSkin, isSkinUnlocked, SKINS } from '../src/lib/core/skins';

describe('ambiances', () => {
  it('se débloquent avec les succès', () => {
    expect(SKINS.filter((s) => isSkinUnlocked(s, 4)).map((s) => s.id)).toEqual([
      'theme',
      'ocean',
      'corail',
    ]);
  });
  it('retombe sur le thème si verrouillée ou inconnue', () => {
    expect(activeSkin('nuit', 8)).toBe('nuit');
    expect(activeSkin('nuit', 3)).toBe('theme');
    expect(activeSkin('x' as never, 30)).toBe('theme');
  });
});
