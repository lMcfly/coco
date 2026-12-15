/**
 * Route d'un mois (SPEC §5) : une pièce par jour, statut calculé (jamais stocké).
 */
import { datesOfMonth, dayOfMonth, daysBetween, type DateKey, type MonthKey } from './dates';
import { canRepair, isWonRecord, REPAIR_WINDOW_DAYS, type DayRecord } from './repair';

export type CoinStatus =
  | 'locked' // à venir
  | 'today' // du jour, pas encore joué
  | 'won' // gagnée (≥ 3/5, le jour même ou réparée)
  | 'failed' // ratée (< 3/5), fissurée
  | 'missed' // jour passé sans quiz, fissurée
  | 'lost' // fissurée depuis plus de 7 jours : grise définitivement
  | 'off'; // avant l'arrivée du joueur : neutre, ne compte pas

export interface Coin {
  readonly date: DateKey;
  readonly day: number;
  readonly status: CoinStatus;
  /** Gagnée grâce à une réparation (animation dédiée, ne compte pas pour la série). */
  readonly repaired: boolean;
  /** Touchable pour lancer une réparation aujourd'hui. */
  readonly repairable: boolean;
}

export type DayRecords = Readonly<Record<DateKey, DayRecord>>;

/** Statut de la pièce de `date`, vu depuis `today`. */
export function coinStatus(
  date: DateKey,
  today: DateKey,
  record: DayRecord | undefined,
): CoinStatus {
  const age = daysBetween(date, today);
  if (age < 0) return 'locked';
  if (isWonRecord(record)) return 'won';
  if (age > REPAIR_WINDOW_DAYS) return 'lost';
  if (record) return 'failed';
  return age === 0 ? 'today' : 'missed';
}

/**
 * Premier jour du joueur : son plus ancien jour joué, ou aujourd'hui s'il n'a rien joué.
 * Les jours d'avant ne sont ni manqués ni réparables (un nouveau venu ne part pas en retard).
 */
export function firstDay(records: DayRecords, today: DateKey): DateKey {
  const played = Object.keys(records).sort()[0];
  return played !== undefined && played < today ? played : today;
}

/** Toutes les pièces du mois, dans l'ordre des jours. */
export function buildRoad(month: MonthKey, today: DateKey, records: DayRecords): Coin[] {
  const start = firstDay(records, today);
  return datesOfMonth(month).map((date) => {
    const record = records[date];
    const off = date < start;
    const status = off ? 'off' : coinStatus(date, today, record);
    return {
      date,
      day: dayOfMonth(date),
      status,
      repaired: status === 'won' && record?.repairedOn !== undefined,
      repairable: !off && canRepair(date, today, record),
    };
  });
}

/** La pièce du jour, si `today` appartient au mois de la route. */
export function todayCoin(road: readonly Coin[], today: DateKey): Coin | undefined {
  return road.find((c) => c.date === today);
}

/**
 * Score du mois = pièces gagnées / jours écoulés (SPEC §5).
 * Jours écoulés = jours passés + aujourd'hui seulement s'il est déjà joué.
 */
export function monthScore(road: readonly Coin[]): { won: number; elapsed: number } {
  const counted = road.filter(
    (c) => c.status !== 'locked' && c.status !== 'today' && c.status !== 'off',
  );
  return { won: counted.filter((c) => c.status === 'won').length, elapsed: counted.length };
}
