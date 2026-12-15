/**
 * Réparation des pièces fissurées (SPEC §5, règles validées le 2026-12-15) :
 * - pièce ratée (< 3/5) ou jour manqué → fissurée, réparable ;
 * - réparable du lendemain du jour (un seul essai le jour même) jusqu'à J+7 inclus ;
 * - essais illimités dans ce délai ; ≥ 3/5 → la pièce devient gagnée ;
 * - à J+8 la pièce est perdue (grise) pour toujours.
 */
import { addDays, daysBetween, type DateKey } from './dates';
import { isWinningScore } from './quiz';

export const REPAIR_WINDOW_DAYS = 7;

/** Ce qui est gardé pour un jour joué (le stockage complet arrive à l'étape 1.7). */
export interface DayRecord {
  /** Score retenu pour le jour (celui de la réparation si elle a réussi). */
  readonly score: number;
  /** Jour où la pièce a été réparée avec succès, le cas échéant. */
  readonly repairedOn?: DateKey | undefined;
}

export function isWonRecord(record: DayRecord | undefined): boolean {
  return record !== undefined && isWinningScore(record.score);
}

/** Dernier jour où la pièce de `date` peut encore être réparée. */
export function repairDeadline(date: DateKey): DateKey {
  return addDays(date, REPAIR_WINDOW_DAYS);
}

/** Vrai si la pièce de `date` est fissurée et encore réparable aujourd'hui. */
export function canRepair(date: DateKey, today: DateKey, record: DayRecord | undefined): boolean {
  const age = daysBetween(date, today);
  return !isWonRecord(record) && age >= 1 && age <= REPAIR_WINDOW_DAYS;
}

/** Jours restants pour réparer (0 = dernier jour), ou `null` si non réparable. */
export function repairDaysLeft(
  date: DateKey,
  today: DateKey,
  record: DayRecord | undefined,
): number | null {
  return canRepair(date, today, record) ? daysBetween(today, repairDeadline(date)) : null;
}

/**
 * Applique le résultat d'une tentative de réparation.
 * Réussie : nouvel enregistrement gagné. Ratée : l'enregistrement d'origine est conservé.
 */
export function applyRepair(
  date: DateKey,
  today: DateKey,
  record: DayRecord | undefined,
  score: number,
): { repaired: boolean; record: DayRecord | undefined } {
  if (!canRepair(date, today, record)) throw new Error(`Pièce du ${date} non réparable`);
  if (!isWinningScore(score)) return { repaired: false, record };
  return { repaired: true, record: { score, repairedOn: today } };
}
