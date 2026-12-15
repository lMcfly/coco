import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  allowedThemes,
  chooseTheme,
  drawTheme,
  isThemeId,
  needsNextThemeReminder,
  refusalReason,
  scheduleProblems,
  THEME_IDS,
  THEME_NAMES,
  themeOf,
  type ThemeSchedule,
} from '../src/lib/core/themes';

const TODAY = '2026-12-15';
const schedule: ThemeSchedule = { '2026-12': 'finance', '2027-02': 'pop' };

describe('catalogue', () => {
  it('6 thèmes, tous nommés', () => {
    expect(THEME_IDS).toHaveLength(6);
    for (const id of THEME_IDS) expect(THEME_NAMES[id]).toBeTruthy();
    expect(isThemeId('pop')).toBe(true);
    expect(isThemeId('sport')).toBe(false);
  });
  it('themeOf', () => {
    expect(themeOf(schedule, '2026-12')).toBe('finance');
    expect(themeOf(schedule, '2027-01')).toBeUndefined();
  });
});

describe('jamais deux mois d’affilée', () => {
  it('exclut le mois d’avant et le mois d’après', () => {
    expect(allowedThemes(schedule, '2027-01')).toEqual([
      'anglais',
      'culture',
      'histoire-geo',
      'francais',
    ]);
  });
  it('sans voisin : les 6', () => {
    expect(allowedThemes({}, '2027-01')).toHaveLength(6);
  });
  it('fonctionne au changement d’année', () => {
    expect(allowedThemes({ '2026-12': 'anglais' }, '2027-01')).not.toContain('anglais');
  });
});

describe('choix manuel (workflow choose-theme)', () => {
  it('accepte un thème autorisé pour un mois futur', () => {
    const next = chooseTheme(schedule, '2027-01', 'anglais', TODAY);
    expect(next['2027-01']).toBe('anglais');
    expect(schedule['2027-01']).toBeUndefined(); // immuable
  });
  it('peut rechoisir un mois futur déjà choisi', () => {
    expect(chooseTheme(schedule, '2027-02', 'culture', TODAY)['2027-02']).toBe('culture');
  });
  it('refuse le thème du mois en cours pour le mois prochain', () => {
    expect(refusalReason(schedule, '2027-01', 'finance', TODAY)).toMatch(/jamais deux mois/);
    expect(() => chooseTheme(schedule, '2027-01', 'finance', TODAY)).toThrow(/Finance – Banque/);
  });
  it('refuse le mois en cours, un mois passé ou un thème inconnu', () => {
    expect(refusalReason(schedule, '2026-12', 'anglais', TODAY)).toMatch(/ne peut plus/);
    expect(refusalReason(schedule, '2026-11', 'anglais', TODAY)).toMatch(/ne peut plus/);
    expect(refusalReason(schedule, '2027-01', 'sport', TODAY)).toMatch(/inconnu/);
    expect(refusalReason(schedule, '2027-01', 'anglais', TODAY)).toBeNull();
  });
});

describe('tirage au sort', () => {
  it('toujours un thème autorisé, quel que soit le hasard', () => {
    for (const r of [0, 0.2, 0.5, 0.99, 0.999999]) {
      expect(allowedThemes(schedule, '2027-01')).toContain(drawTheme(schedule, '2027-01', () => r));
    }
  });
  it('couvre tous les thèmes autorisés', () => {
    const drawn = new Set([0, 0.25, 0.5, 0.75].map((r) => drawTheme(schedule, '2027-01', () => r)));
    expect(drawn.size).toBe(4);
  });
  it('résiste à un générateur hors bornes', () => {
    expect(drawTheme({}, '2027-01', () => 1)).toBe('pop');
    expect(drawTheme({}, '2027-01', () => -0.5)).toBe('anglais');
  });
  it('utilise Math.random par défaut', () => {
    expect(isThemeId(drawTheme({}, '2027-01'))).toBe(true);
  });
});

describe('rappel du 25', () => {
  it.each([
    ['2026-12-24', {}, false],
    ['2026-12-25', {}, true],
    ['2026-12-31', {}, true],
    ['2026-12-28', { '2027-01': 'pop' }, false],
  ] as const)('%s → %s', (today, sched, expected) => {
    expect(needsNextThemeReminder(sched, today)).toBe(expected);
  });
});

describe('scheduleProblems', () => {
  it('calendrier valide', () => {
    expect(
      scheduleProblems({ '2026-12': 'finance', '2027-01': 'pop', '2027-02': 'finance' }),
    ).toEqual([]);
  });
  it('détecte les erreurs', () => {
    expect(scheduleProblems([])).toHaveLength(1);
    expect(scheduleProblems(null)).toHaveLength(1);
    expect(
      scheduleProblems({
        '2026-13': 'pop',
        '2027-01': 'sport',
        '2027-03': 7,
        '2026-11': 'pop',
        '2026-12': 'pop',
      }),
    ).toEqual([
      'Mois invalide : 2026-13',
      '2027-01 : thème inconnu sport',
      '2027-03 : thème inconnu 7',
      '2026-11 et 2026-12 : même thème pop',
    ]);
  });
  it('public/data/themes.json est valide', () => {
    const data: unknown = JSON.parse(
      readFileSync(new URL('../public/data/themes.json', import.meta.url), 'utf8'),
    );
    expect(scheduleProblems(data)).toEqual([]);
  });
});
