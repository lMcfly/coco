import { describe, expect, it } from 'vitest';
import {
  addDays,
  addMonths,
  dayOfMonth,
  datesOfMonth,
  daysBetween,
  daysInMonth,
  isDateKey,
  isMonthKey,
  isParisTimeReached,
  minutesUntilParis,
  waitLabel,
  monthOf,
  parisParts,
  todayKey,
} from '../src/lib/core/dates';

const at = (iso: string) => new Date(iso);

describe('todayKey (heure de Paris)', () => {
  it('hiver (UTC+1) : 23h30 UTC = déjà le lendemain à Paris', () => {
    expect(todayKey(at('2026-12-15T22:59:00Z'))).toBe('2026-12-15');
    expect(todayKey(at('2026-12-15T23:00:00Z'))).toBe('2026-12-16');
  });
  it('été (UTC+2) : bascule à 22h UTC', () => {
    expect(todayKey(at('2026-07-14T21:59:59Z'))).toBe('2026-07-14');
    expect(todayKey(at('2026-07-14T22:00:00Z'))).toBe('2026-07-15');
  });
  it('passage à la nouvelle année', () => {
    expect(todayKey(at('2026-12-31T23:30:00Z'))).toBe('2027-01-01');
  });
  it("jours de changement d'heure", () => {
    expect(todayKey(at('2026-03-29T01:30:00Z'))).toBe('2026-03-29'); // 3h30 CEST
    expect(todayKey(at('2026-10-25T00:30:00Z'))).toBe('2026-10-25'); // 2h30 CEST
    expect(todayKey(at('2026-10-24T22:30:00Z'))).toBe('2026-10-25'); // 0h30 CEST
  });
  it('utilise maintenant par défaut', () => {
    expect(isDateKey(todayKey())).toBe(true);
  });
  it('refuse un instant invalide', () => {
    expect(() => todayKey(new Date('nope'))).toThrow(/invalide/);
  });
});

describe('parisParts / isParisTimeReached', () => {
  it('heure locale correcte été et hiver', () => {
    expect(parisParts(at('2026-12-15T07:30:00Z'))).toEqual({
      year: 2026,
      month: 12,
      day: 15,
      hour: 8,
      minute: 30,
    });
    expect(parisParts(at('2026-07-01T07:30:00Z')).hour).toBe(9);
    expect(parisParts(at('2026-12-15T23:05:00Z')).hour).toBe(0);
  });
  it('8h30 Paris atteint ou non', () => {
    expect(isParisTimeReached(at('2026-12-15T07:29:00Z'), 8, 30)).toBe(false);
    expect(isParisTimeReached(at('2026-12-15T07:30:00Z'), 8, 30)).toBe(true);
    expect(isParisTimeReached(at('2026-07-15T06:30:00Z'), 8, 30)).toBe(true);
  });
  it('minute par défaut = 0 (notification à 9h)', () => {
    expect(isParisTimeReached(at('2026-12-15T07:59:00Z'), 9)).toBe(false);
    expect(isParisTimeReached(at('2026-12-15T08:00:00Z'), 9)).toBe(true);
  });
});

describe('validation des clés', () => {
  it.each(['2026-12-15', '2028-02-29', '2000-02-29', '1000-01-01', '9999-12-31'])(
    '%s valide',
    (d) => expect(isDateKey(d)).toBe(true),
  );
  it.each([
    '2026-02-29',
    '2100-02-29',
    '2026-13-01',
    '2026-00-10',
    '2026-04-31',
    '2026-1-5',
    '',
    '0000-01-01',
  ])('%s invalide', (d) => expect(isDateKey(d)).toBe(false));
  it('mois', () => {
    expect(isMonthKey('2026-12')).toBe(true);
    expect(isMonthKey('2026-13')).toBe(false);
    expect(isMonthKey('2026-00')).toBe(false);
    expect(isMonthKey('26-12')).toBe(false);
    expect(isMonthKey('0000-01')).toBe(false);
    expect(isMonthKey('0004-02')).toBe(false);
  });
  it('les fonctions refusent une date invalide', () => {
    expect(() => addDays('2026-02-30', 1)).toThrow(/Date invalide/);
    expect(() => monthOf('n/a')).toThrow(/Date invalide/);
    expect(() => daysInMonth('2026-13')).toThrow(/Mois invalide/);
    expect(() => addMonths('x', 1)).toThrow(/Mois invalide/);
    expect(() => addDays('2026-12-15', 1.5)).toThrow(/entier/);
    expect(() => addDays('2026-12-15', Number.NaN)).toThrow(/entier/);
    expect(() => addMonths('2026-12', 0.5)).toThrow(/entier/);
  });
});

describe('arithmétique des jours', () => {
  it('addDays traverse mois, années et changements d’heure', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
    expect(addDays('2028-03-01', -1)).toBe('2028-02-29');
    expect(addDays('2026-03-28', 1)).toBe('2026-03-29');
    expect(addDays('2026-03-29', 1)).toBe('2026-03-30');
    expect(addDays('2026-10-25', 1)).toBe('2026-10-26');
    expect(addDays('2026-12-15', 0)).toBe('2026-12-15');
  });
  it('daysBetween (règle des 7 jours)', () => {
    expect(daysBetween('2026-12-08', '2026-12-15')).toBe(7);
    expect(daysBetween('2026-12-15', '2026-12-08')).toBe(-7);
    expect(daysBetween('2026-03-25', '2026-04-01')).toBe(7);
    expect(daysBetween('2026-10-20', '2026-10-27')).toBe(7);
    expect(daysBetween('2026-12-28', '2027-01-04')).toBe(7);
  });
  it('monthOf / dayOfMonth', () => {
    expect(monthOf('2026-12-15')).toBe('2026-12');
    expect(dayOfMonth('2026-12-15')).toBe(15);
    expect(dayOfMonth('2026-12-01')).toBe(1);
  });
});

describe('mois', () => {
  it.each([
    ['2026-01', 31],
    ['2026-02', 28],
    ['2028-02', 29],
    ['2100-02', 28],
    ['2000-02', 29],
    ['2026-04', 30],
    ['2026-12', 31],
  ])('%s compte %i jours', (m, n) => {
    expect(daysInMonth(m)).toBe(n);
    const all = datesOfMonth(m);
    expect(all).toHaveLength(n);
    expect(all[0]).toBe(`${m}-01`);
    expect(all.at(-1)).toBe(`${m}-${n}`);
    expect(all.every(isDateKey)).toBe(true);
  });
  it('addMonths', () => {
    expect(addMonths('2026-12', 1)).toBe('2027-01');
    expect(addMonths('2027-01', -1)).toBe('2026-12');
    expect(addMonths('2026-05', 0)).toBe('2026-05');
    expect(addMonths('2026-05', 14)).toBe('2027-07');
    expect(addMonths('2026-05', -17)).toBe('2024-12');
  });
});

describe('minutesUntilParis / waitLabel', () => {
  // 18/12 en hiver : Paris = UTC+1.
  it('compte jusqu’au prochain 8h30', () => {
    expect(minutesUntilParis(new Date('2026-12-18T06:00:00Z'), 8, 30)).toBe(90);
    expect(minutesUntilParis(new Date('2026-12-18T19:25:00Z'), 8, 30)).toBe(12 * 60 + 5);
    expect(minutesUntilParis(new Date('2026-12-18T07:30:00Z'), 8, 30)).toBe(1440);
    expect(minutesUntilParis(new Date('2026-12-18T22:00:00Z'), 8)).toBe(9 * 60);
  });
  it('formate', () => {
    expect(waitLabel(42)).toBe('42 min');
    expect(waitLabel(785)).toBe('13 h 05');
  });
});
