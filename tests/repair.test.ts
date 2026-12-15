import { describe, expect, it } from 'vitest';
import {
  applyRepair,
  canRepair,
  isWonRecord,
  repairDaysLeft,
  repairDeadline,
  REPAIR_WINDOW_DAYS,
} from '../src/lib/core/repair';

const D = '2026-12-08';
const failed = { score: 2 };
const won = { score: 4 };

describe('délai de réparation (validé : J+1 à J+7 inclus)', () => {
  it('7 jours', () => {
    expect(REPAIR_WINDOW_DAYS).toBe(7);
    expect(repairDeadline(D)).toBe('2026-12-15');
    expect(repairDeadline('2026-12-28')).toBe('2027-01-04');
  });
  it.each([
    ['2026-12-08', false], // le jour même : un seul essai
    ['2026-12-09', true],
    ['2026-12-15', true], // dernier jour inclus
    ['2026-12-16', false], // perdue
    ['2026-12-01', false], // jour futur
  ])('jour manqué du 08, aujourd’hui %s → réparable : %s', (today, ok) => {
    expect(canRepair(D, today, undefined)).toBe(ok);
    expect(canRepair(D, today, failed)).toBe(ok);
  });
  it('une pièce gagnée ne se répare pas', () => {
    expect(canRepair(D, '2026-12-10', won)).toBe(false);
  });
  it('jours restants', () => {
    expect(repairDaysLeft(D, '2026-12-09', undefined)).toBe(6);
    expect(repairDaysLeft(D, '2026-12-15', failed)).toBe(0);
    expect(repairDaysLeft(D, '2026-12-16', failed)).toBeNull();
    expect(repairDaysLeft(D, '2026-12-10', won)).toBeNull();
  });
});

describe('applyRepair', () => {
  it('≥ 3/5 → pièce gagnée, marquée réparée', () => {
    expect(applyRepair(D, '2026-12-12', failed, 3)).toEqual({
      repaired: true,
      record: { score: 3, repairedOn: '2026-12-12' },
    });
    expect(applyRepair(D, '2026-12-12', undefined, 5).repaired).toBe(true);
  });
  it('< 3/5 → reste fissurée, enregistrement d’origine conservé (on peut retenter)', () => {
    expect(applyRepair(D, '2026-12-12', failed, 2)).toEqual({ repaired: false, record: failed });
    expect(applyRepair(D, '2026-12-12', undefined, 0)).toEqual({
      repaired: false,
      record: undefined,
    });
    expect(canRepair(D, '2026-12-13', failed)).toBe(true);
  });
  it('refuse hors délai ou sur une pièce gagnée', () => {
    expect(() => applyRepair(D, '2026-12-16', failed, 5)).toThrow(/non réparable/);
    expect(() => applyRepair(D, D, failed, 5)).toThrow(/non réparable/);
    expect(() => applyRepair(D, '2026-12-10', won, 5)).toThrow(/non réparable/);
  });
});

describe('isWonRecord', () => {
  it('seuil 3/5', () => {
    expect(isWonRecord(undefined)).toBe(false);
    expect(isWonRecord({ score: 2 })).toBe(false);
    expect(isWonRecord({ score: 3 })).toBe(true);
  });
});
