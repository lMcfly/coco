/**
 * Dates de Coco — TOUJOURS en heure de Paris.
 * Un jour = une clé `AAAA-MM-JJ` (DateKey), un mois = `AAAA-MM` (MonthKey).
 * Les clés se comparent comme des chaînes (ordre lexical = ordre chronologique).
 * Seul fichier autorisé à convertir un instant en jour (voir LESSONS : piège UTC).
 */

export const PARIS_TZ = 'Europe/Paris';

/** Jour calendaire, ex. `2026-12-15`. */
export type DateKey = string;
/** Mois calendaire, ex. `2026-12`. */
export type MonthKey = string;

export interface ParisParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
}

const DAY_MS = 86_400_000;
// Années 1000–9999 seulement : Date.UTC interprète 0–99 comme 1900+.
const DATE_RE = /^([1-9]\d{3})-(\d{2})-(\d{2})$/;
const MONTH_RE = /^([1-9]\d{3})-(\d{2})$/;

const parisFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: PARIS_TZ,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

const pad = (n: number, width = 2): string => String(n).padStart(width, '0');

/** Composantes de l'heure de Paris pour un instant donné. */
export function parisParts(instant: Date): ParisParts {
  if (Number.isNaN(instant.getTime())) throw new Error('Instant invalide');
  const parts = new Map(parisFormatter.formatToParts(instant).map((p) => [p.type, p.value]));
  const get = (type: Intl.DateTimeFormatPartTypes): number => Number(parts.get(type));
  return {
    year: get('year'),
    month: get('month'),
    day: get('day'),
    hour: get('hour'),
    minute: get('minute'),
  };
}

/** Le jour (heure de Paris) de cet instant ; par défaut, maintenant. */
export function todayKey(now: Date = new Date()): DateKey {
  const p = parisParts(now);
  return `${pad(p.year, 4)}-${pad(p.month)}-${pad(p.day)}`;
}

/** Vrai si, à Paris, il est au moins `hour`:`minute` (ex. 8h30 → questions dispo). */
export function isParisTimeReached(now: Date, hour: number, minute = 0): boolean {
  const p = parisParts(now);
  return p.hour * 60 + p.minute >= hour * 60 + minute;
}

/** Minutes avant le prochain `hour`:`minute` à Paris (demain si l'heure est passée). */
export function minutesUntilParis(now: Date, hour: number, minute = 0): number {
  const p = parisParts(now);
  const left = (hour * 60 + minute - (p.hour * 60 + p.minute) + 1440) % 1440;
  return left === 0 ? 1440 : left;
}

/** « 13 h 05 » ou « 42 min » : durée courte lisible. */
export function waitLabel(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  return `${Math.floor(minutes / 60)} h ${pad(minutes % 60)}`;
}

function assertInteger(n: number, label: string): void {
  if (!Number.isInteger(n)) throw new Error(`${label} doit être un entier : ${n}`);
}

function splitDate(date: DateKey): [number, number, number] {
  const m = DATE_RE.exec(date);
  if (!m || !isDateKey(date)) throw new Error(`Date invalide : ${date}`);
  return [Number(m[1]), Number(m[2]), Number(m[3])];
}

function splitMonth(month: MonthKey): [number, number] {
  const m = MONTH_RE.exec(month);
  const mm = Number(m?.[2]);
  if (!m || mm < 1 || mm > 12) throw new Error(`Mois invalide : ${month}`);
  return [Number(m[1]), mm];
}

/** Vrai pour une clé `AAAA-MM-JJ` qui désigne un jour réel du calendrier. */
export function isDateKey(value: string): boolean {
  const m = DATE_RE.exec(value);
  if (!m) return false;
  const [mo, d] = [Number(m[2]), Number(m[3])];
  return mo >= 1 && mo <= 12 && d >= 1 && d <= daysInMonth(`${m[1]}-${m[2]}`);
}

/** Vrai pour une clé `AAAA-MM` valide. */
export function isMonthKey(value: string): boolean {
  const m = MONTH_RE.exec(value);
  const mm = Number(m?.[2]);
  return !!m && mm >= 1 && mm <= 12;
}

/** Calcul calendaire pur (UTC interne, sans heure : aucun effet d'heure d'été). */
function toEpochDay(date: DateKey): number {
  const [y, m, d] = splitDate(date);
  return Date.UTC(y, m - 1, d) / DAY_MS;
}

function fromEpochDay(epochDay: number): DateKey {
  const dt = new Date(epochDay * DAY_MS);
  return `${pad(dt.getUTCFullYear(), 4)}-${pad(dt.getUTCMonth() + 1)}-${pad(dt.getUTCDate())}`;
}

export function addDays(date: DateKey, days: number): DateKey {
  assertInteger(days, 'days');
  return fromEpochDay(toEpochDay(date) + days);
}

/** Nombre de jours de `from` à `to` (positif si `to` est après). */
export function daysBetween(from: DateKey, to: DateKey): number {
  return toEpochDay(to) - toEpochDay(from);
}

export function monthOf(date: DateKey): MonthKey {
  splitDate(date);
  return date.slice(0, 7);
}

export function dayOfMonth(date: DateKey): number {
  return splitDate(date)[2];
}

export function daysInMonth(month: MonthKey): number {
  const [y, m] = splitMonth(month);
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}

/** Tous les jours du mois, dans l'ordre (28 à 31 clés). */
export function datesOfMonth(month: MonthKey): DateKey[] {
  const count = daysInMonth(month);
  return Array.from({ length: count }, (_, i) => `${month}-${pad(i + 1)}`);
}

export function addMonths(month: MonthKey, months: number): MonthKey {
  assertInteger(months, 'months');
  const [y, m] = splitMonth(month);
  const index = y * 12 + (m - 1) + months;
  return `${pad(Math.floor(index / 12), 4)}-${pad((index % 12) + 1)}`;
}
