/**
 * Progression du joueur sur CET appareil (SPEC §11) — seul module qui touche localStorage.
 * Format validé par l'utilisateur le 2026-12-15. Statuts des pièces et série NE sont PAS
 * stockés : ils sont recalculés (core/road, core/streak).
 * ⚠️ Changer le format = nouvelle version + migration (LESSONS [données]).
 */
import { z } from 'zod';
import { isDateKey, type DateKey } from '../core/dates';
import { applyRepair } from '../core/repair';
import { ENGLISH_LEVELS, type EnglishLevel } from '../core/themes';
import { migrateToCurrent } from './migrations';

export const STORAGE_KEY = 'coco:progress';
export const CURRENT_VERSION = 4;
export const NAME_MAX_LENGTH = 30;

const dateKey = z.string().refine(isDateKey, { message: 'Date invalide' });

export const dayRecordSchema = z.strictObject({
  score: z.number().int().min(0).max(5),
  playedAt: z.iso.datetime(),
  repairedOn: dateKey.optional(),
  /** Réponses choisies (index 0–3), dans l'ordre des questions (v3 ; révision, carnet). */
  picks: z.array(z.number().int().min(0).max(3)).max(15).optional(),
  /** Question bonus du dimanche réussie (v3). */
  bonus: z.boolean().optional(),
  /** Joker 50/50 utilisé ce jour-là (v4). */
  joker: z.boolean().optional(),
});

export const progressSchema = z.strictObject({
  version: z.literal(CURRENT_VERSION),
  player: z
    .strictObject({
      name: z.string().trim().min(1).max(NAME_MAX_LENGTH),
      englishLevel: z.enum(ENGLISH_LEVELS),
    })
    .nullable(),
  days: z.record(dateKey, dayRecordSchema),
  chestsSeen: z.array(z.string().min(1)),
  /** Mois dont le récap de fin de mois a déjà été montré (v2). */
  recapsSeen: z.array(z.string().min(1)),
  settings: z.strictObject({ notifications: z.boolean() }),
});

export type Progress = z.infer<typeof progressSchema>;
export type StoredDay = z.infer<typeof dayRecordSchema>;

/** Accès minimal au stockage (localStorage en vrai, faux stockage en test). */
export type KeyValueStorage = Pick<Storage, 'getItem' | 'setItem'>;

export function emptyProgress(): Progress {
  return {
    version: CURRENT_VERSION,
    player: null,
    days: {},
    chestsSeen: [],
    recapsSeen: [],
    settings: { notifications: false },
  };
}

/** Migre puis valide des données inconnues ; lève une erreur lisible si impossible. */
export function parseProgress(data: unknown): Progress {
  const result = progressSchema.safeParse(migrateToCurrent(data, CURRENT_VERSION));
  if (!result.success) {
    const first = result.error.issues[0];
    throw new Error(`Progression invalide : ${first?.path.join('.')} ${first?.message}`);
  }
  return result.data;
}

/* ───────────── Modifications (pures, renvoient une nouvelle progression) ───────────── */

export function setPlayer(p: Progress, name: string, englishLevel: EnglishLevel): Progress {
  const player = progressSchema.shape.player.parse({ name: name.trim(), englishLevel });
  return { ...p, player };
}

/** Enregistre le quiz du jour. Un seul essai par jour : un 2e enregistrement est refusé. */
export function recordDay(
  p: Progress,
  date: DateKey,
  score: number,
  now: Date,
  picks?: readonly number[],
  joker = false,
): Progress {
  if (p.days[date]) throw new Error(`Le quiz du ${date} a déjà été joué`);
  const day = dayRecordSchema.parse({
    score,
    playedAt: now.toISOString(),
    ...(picks ? { picks: [...picks] } : {}),
    ...(joker ? { joker: true } : {}),
  });
  return { ...p, days: { ...p.days, [date]: day } };
}

/** Enregistre une tentative de réparation (règles dans core/repair). */
export function recordRepair(
  p: Progress,
  date: DateKey,
  today: DateKey,
  score: number,
  now: Date,
): { progress: Progress; repaired: boolean } {
  const before = p.days[date];
  const { repaired, record } = applyRepair(date, today, before, score);
  if (!repaired || !record) return { progress: p, repaired: false };
  const day: StoredDay = {
    ...record,
    playedAt: before?.playedAt ?? now.toISOString(),
    ...(before?.picks ? { picks: before.picks } : {}),
    ...(before?.bonus !== undefined ? { bonus: before.bonus } : {}),
    ...(before?.joker ? { joker: true } : {}),
  };
  return { progress: { ...p, days: { ...p.days, [date]: day } }, repaired: true };
}

/** Jokers 50/50 disponibles : un par coffre ouvert, moins ceux déjà utilisés. */
export function jokersLeft(p: Progress): number {
  const used = Object.values(p.days).filter((d) => d.joker).length;
  return Math.max(0, p.chestsSeen.length - used);
}

/** Question bonus du dimanche : une seule tentative, après le quiz du jour. */
export function recordBonus(p: Progress, date: DateKey, ok: boolean): Progress {
  const day = p.days[date];
  if (!day || day.bonus !== undefined) return p;
  return { ...p, days: { ...p.days, [date]: { ...day, bonus: ok } } };
}

export function markChestSeen(p: Progress, chestId: string): Progress {
  return p.chestsSeen.includes(chestId) ? p : { ...p, chestsSeen: [...p.chestsSeen, chestId] };
}

export function markRecapSeen(p: Progress, month: string): Progress {
  return p.recapsSeen.includes(month) ? p : { ...p, recapsSeen: [...p.recapsSeen, month] };
}

export function setNotifications(p: Progress, enabled: boolean): Progress {
  return { ...p, settings: { ...p.settings, notifications: enabled } };
}

/* ───────────────────────────── Lecture / écriture ───────────────────────────── */

export type LoadIssue = 'corrupt' | 'newer-version';

export interface LoadResult {
  progress: Progress;
  /** `corrupt` : données illisibles mises de côté ; `newer-version` : ne pas écrire. */
  issue: LoadIssue | null;
}

function storedVersion(raw: string): number | null {
  try {
    const v: unknown = (JSON.parse(raw) as { version?: unknown } | null)?.version;
    return typeof v === 'number' ? v : null;
  } catch {
    return null;
  }
}

export function loadProgress(storage: KeyValueStorage, now = new Date()): LoadResult {
  const raw = storage.getItem(STORAGE_KEY);
  if (raw === null) return { progress: emptyProgress(), issue: null };
  if ((storedVersion(raw) ?? 0) > CURRENT_VERSION) {
    return { progress: emptyProgress(), issue: 'newer-version' };
  }
  try {
    return { progress: parseProgress(JSON.parse(raw)), issue: null };
  } catch {
    // Jamais d'effacement silencieux : on met les données de côté avant de repartir à zéro.
    storage.setItem(`${STORAGE_KEY}:corrupt:${now.toISOString()}`, raw);
    return { progress: emptyProgress(), issue: 'corrupt' };
  }
}

/** Sauvegarde ; renvoie `false` si le stockage refuse (plein, navigation privée…). */
export function saveProgress(storage: KeyValueStorage, p: Progress): boolean {
  const raw = storage.getItem(STORAGE_KEY);
  if (raw !== null && (storedVersion(raw) ?? 0) > CURRENT_VERSION) {
    throw new Error('Progression enregistrée par une version plus récente : écriture refusée');
  }
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(progressSchema.parse(p)));
    return true;
  } catch (error) {
    if (error instanceof z.ZodError) throw error;
    return false;
  }
}
