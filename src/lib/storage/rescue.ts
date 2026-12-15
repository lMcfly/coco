/**
 * Copies de secours : quand des données sont illisibles au démarrage, `loadProgress` les met
 * de côté sous `coco:progress:corrupt:<date>`. Ce module les retrouve, sauve tout ce qui est
 * encore valide (jour par jour) et les fusionne avec la progression actuelle.
 */
import { isDateKey } from '../core/dates';
import {
  dayRecordSchema,
  emptyProgress,
  parseProgress,
  progressSchema,
  STORAGE_KEY,
  type Progress,
} from './progress';

export const RESCUE_PREFIX = `${STORAGE_KEY}:corrupt:`;

export type ListableStorage = Pick<Storage, 'getItem' | 'key' | 'length'>;

export interface RescueCopy {
  key: string;
  savedAt: string;
  progress: Progress;
  days: number;
}

const playerSchema = progressSchema.shape.player;

function strings(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((v): v is string => typeof v === 'string' && v !== '')
    : [];
}

/** Ce qui reste de valide dans un objet abîmé (joueur, jours un par un, coffres, récaps). */
function salvageObject(data: Record<string, unknown>): Progress {
  const player = playerSchema.safeParse(data.player);
  const days: Progress['days'] = {};
  const rawDays = typeof data.days === 'object' && data.days !== null ? data.days : {};
  for (const [date, record] of Object.entries(rawDays)) {
    const day = dayRecordSchema.safeParse(record);
    if (isDateKey(date) && day.success) days[date] = day.data;
  }
  const settings = data.settings as { notifications?: unknown } | undefined;
  return {
    ...emptyProgress(),
    player: player.success ? player.data : null,
    days,
    chestsSeen: strings(data.chestsSeen),
    recapsSeen: strings(data.recapsSeen),
    settings: { notifications: settings?.notifications === true },
  };
}

/** Progression récupérable depuis un texte sauvegardé, ou null s'il n'y a rien à sauver. */
export function salvageProgress(raw: string): Progress | null {
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return null;
  }
  try {
    return parseProgress(data);
  } catch {
    if (typeof data !== 'object' || data === null || Array.isArray(data)) return null;
    const progress = salvageObject(data as Record<string, unknown>);
    return progress.player || Object.keys(progress.days).length > 0 ? progress : null;
  }
}

/** Copies de secours récupérables, les plus récentes d'abord. */
export function listRescueCopies(storage: ListableStorage): RescueCopy[] {
  const copies: RescueCopy[] = [];
  for (let i = 0; i < storage.length; i += 1) {
    const key = storage.key(i);
    if (!key?.startsWith(RESCUE_PREFIX)) continue;
    const progress = salvageProgress(storage.getItem(key) ?? '');
    if (!progress) continue;
    copies.push({
      key,
      savedAt: key.slice(RESCUE_PREFIX.length),
      progress,
      days: Object.keys(progress.days).length,
    });
  }
  return copies.sort((a, b) => b.savedAt.localeCompare(a.savedAt));
}

/** Fusion : la progression actuelle garde la priorité ; on ajoute ce qui lui manque. */
export function mergeProgress(current: Progress, rescued: Progress): Progress {
  return {
    ...current,
    player: current.player ?? rescued.player,
    days: { ...rescued.days, ...current.days },
    chestsSeen: [...new Set([...current.chestsSeen, ...rescued.chestsSeen])],
    recapsSeen: [...new Set([...current.recapsSeen, ...rescued.recapsSeen])],
    settings: { notifications: current.settings.notifications || rescued.settings.notifications },
  };
}

/** Restaure toutes les copies d'un coup dans la progression actuelle. */
export function restoreAll(current: Progress, copies: RescueCopy[]): Progress {
  return copies.reduce((acc, copy) => mergeProgress(acc, copy.progress), current);
}

export type ClearableStorage = ListableStorage & Pick<Storage, 'removeItem'>;

/** Efface toute la progression de Coco sur ce téléphone (copies de secours comprises). */
export function clearAllProgress(storage: ClearableStorage): number {
  const keys: string[] = [];
  for (let i = 0; i < storage.length; i += 1) {
    const key = storage.key(i);
    if (key === STORAGE_KEY || key?.startsWith(RESCUE_PREFIX)) keys.push(key);
  }
  keys.forEach((k) => storage.removeItem(k));
  return keys.length;
}
