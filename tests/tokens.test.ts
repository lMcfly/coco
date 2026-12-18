import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { contrastRatio } from '../src/lib/core/contrast';

const css = readFileSync(new URL('../src/styles/tokens.css', import.meta.url), 'utf8');
const THEMES = ['anglais', 'finance', 'culture', 'histoire-geo', 'francais', 'pop'] as const;

function vars(block: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const m of block.matchAll(/--([\w-]+):\s*([^;]+);/g)) out[m[1]!] = m[2]!.trim();
  return out;
}

function blockOf(selector: string): string {
  const start = css.indexOf(`${selector} {`);
  if (start < 0) throw new Error(`Bloc ${selector} absent de tokens.css`);
  return css.slice(start, css.indexOf('}', start));
}

const base = vars(blockOf(':root'));
const palette = (theme: string) => ({ ...base, ...vars(blockOf(`[data-theme='${theme}']`)) });

// [texte, fond, ratio minimum] : 4.5 pour le texte, 3 pour les éléments d'interface.
const PAIRS: [string, string, number][] = [
  ['c-text', 'c-bg', 4.5],
  ['c-text', 'c-surface', 4.5],
  ['c-text-soft', 'c-bg', 4.5],
  ['c-text-soft', 'c-surface', 4.5],
  ['c-accent-text', 'c-accent', 4.5],
  ['c-accent', 'c-bg', 3],
  ['c-accent', 'c-surface', 3],
];

describe('tokens.css', () => {
  it.each(['base', ...THEMES])('%s : contrastes suffisants', (theme) => {
    const p = theme === 'base' ? base : palette(theme);
    for (const [fg, bg, min] of PAIRS) {
      const ratio = contrastRatio(p[fg]!, p[bg]!);
      expect(ratio, `${theme} ${fg} sur ${bg} = ${ratio.toFixed(2)}`).toBeGreaterThanOrEqual(min);
    }
  });

  it.each(['ocean', 'corail', 'menthe', 'nuit', 'or'])('ambiance %s : contrastes', (skin) => {
    const p = { ...base, ...vars(blockOf(`:root[data-skin='${skin}']`)) };
    for (const [fg, bg, min] of PAIRS) {
      const ratio = contrastRatio(p[fg]!, p[bg]!);
      expect(ratio, `${skin} ${fg} sur ${bg} = ${ratio.toFixed(2)}`).toBeGreaterThanOrEqual(min);
    }
  });

  it('retours de réponse lisibles sur leur fond', () => {
    expect(contrastRatio(base['c-success']!, base['c-success-bg']!)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(base['c-error']!, base['c-error-bg']!)).toBeGreaterThanOrEqual(4.5);
  });

  it('chaque thème redéfinit toute la palette de couleurs', () => {
    const keys = Object.keys(vars(blockOf(`[data-theme='anglais']`)));
    for (const t of THEMES)
      expect(Object.keys(vars(blockOf(`[data-theme='${t}']`)))).toEqual(
        expect.arrayContaining(keys),
      );
  });

  it('durées entre 150 et 400 ms', () => {
    for (const k of ['dur-fast', 'dur-base', 'dur-slow']) {
      const ms = parseInt(base[k]!, 10);
      expect(ms).toBeGreaterThanOrEqual(150);
      expect(ms).toBeLessThanOrEqual(400);
    }
  });

  it('cible tactile ≥ 44 px', () => {
    expect(parseInt(base['tap-min']!, 10)).toBeGreaterThanOrEqual(44);
  });
});
