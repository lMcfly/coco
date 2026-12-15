import { describe, expect, it } from 'vitest';
import { difficultyOf, parseSchedule, planDay } from '../scripts/lib/day';

describe('difficultyOf', () => {
  it('suit la SPEC : 1–10 facile, 11–20 moyen, 21+ pointu', () => {
    expect(difficultyOf('2026-12-01')).toBe('facile');
    expect(difficultyOf('2026-12-10')).toBe('facile');
    expect(difficultyOf('2026-12-11')).toBe('moyen');
    expect(difficultyOf('2026-12-20')).toBe('moyen');
    expect(difficultyOf('2026-12-21')).toBe('pointu');
    expect(difficultyOf('2026-12-31')).toBe('pointu');
  });
});

describe('parseSchedule', () => {
  it('accepte un calendrier valide', () => {
    expect(parseSchedule({ '2026-12': 'finance' })).toEqual({ '2026-12': 'finance' });
  });
  it('refuse un calendrier invalide avec un message lisible', () => {
    expect(() => parseSchedule({ '2026-12': 'cuisine' })).toThrow(/themes.json invalide/);
  });
});

describe('planDay', () => {
  it('reprend le thème choisi sans réécrire le calendrier', () => {
    const plan = planDay({ '2026-12': 'pop' }, '2026-12-15');
    expect(plan).toEqual({
      date: '2026-12-15',
      day: 15,
      theme: 'pop',
      themeName: 'Pop Culture',
      difficulty: 'moyen',
      newSchedule: null,
    });
  });
  it('tire au sort un thème autorisé si le mois n’en a pas', () => {
    const plan = planDay({ '2026-11': 'anglais' }, '2026-12-01', () => 0);
    expect(plan.theme).not.toBe('anglais');
    expect(plan.newSchedule).toEqual({ '2026-11': 'anglais', '2026-12': plan.theme });
  });
});
