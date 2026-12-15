import { describe, expect, it } from 'vitest';
import { emptyProgress, type Progress } from '../src/lib/storage/progress';
import {
  clearAllProgress,
  listRescueCopies,
  mergeProgress,
  RESCUE_PREFIX,
  restoreAll,
  salvageProgress,
  type ListableStorage,
} from '../src/lib/storage/rescue';

const day = (score: number) => ({ score, playedAt: '2026-12-10T09:00:00.000Z' });
const player = { name: 'Lou', englishLevel: 'beginner' as const };
const full = (): Progress => ({
  ...emptyProgress(),
  player,
  days: { '2026-12-10': day(4) },
  chestsSeen: ['2026-12-W1'],
});

function storage(entries: Record<string, string>): ListableStorage {
  const keys = Object.keys(entries);
  return {
    length: keys.length + 1,
    key: (i) => (i < keys.length ? keys[i]! : null),
    getItem: (k) => entries[k] ?? null,
  };
}

describe('salvageProgress', () => {
  it('lit une progression valide telle quelle', () => {
    expect(salvageProgress(JSON.stringify(full()))).toEqual(full());
  });
  it('sauve les jours valides d’un fichier abîmé', () => {
    const broken = {
      version: 2,
      player: { name: '', englishLevel: 'x' },
      days: { '2026-12-10': day(4), '2026-12-11': { score: 9 }, nope: day(1) },
      chestsSeen: ['a', 3, ''],
      recapsSeen: 'oops',
      settings: { notifications: true },
      extra: 1,
    };
    const p = salvageProgress(JSON.stringify(broken));
    expect(p?.player).toBeNull();
    expect(Object.keys(p?.days ?? {})).toEqual(['2026-12-10']);
    expect(p?.chestsSeen).toEqual(['a']);
    expect(p?.recapsSeen).toEqual([]);
    expect(p?.settings.notifications).toBe(true);
  });
  it('sauve un joueur seul, même sans jours ni réglages', () => {
    expect(salvageProgress(JSON.stringify({ player, days: 3 }))?.player).toEqual(player);
  });
  it('rien à sauver → null', () => {
    expect(salvageProgress('{oups')).toBeNull();
    expect(salvageProgress('[1]')).toBeNull();
    expect(salvageProgress('null')).toBeNull();
    expect(salvageProgress(JSON.stringify({ days: {} }))).toBeNull();
  });
});

describe('listRescueCopies', () => {
  it('liste les copies récupérables, les plus récentes d’abord', () => {
    const copies = listRescueCopies(
      storage({
        'coco:progress': JSON.stringify(full()),
        [`${RESCUE_PREFIX}2026-12-01T10:00:00.000Z`]: JSON.stringify(full()),
        [`${RESCUE_PREFIX}2026-12-14T10:00:00.000Z`]: JSON.stringify({
          days: { '2026-12-12': day(2) },
        }),
        [`${RESCUE_PREFIX}2026-12-15T10:00:00.000Z`]: 'illisible',
        autre: 'x',
      }),
    );
    expect(copies.map((c) => [c.savedAt, c.days])).toEqual([
      ['2026-12-14T10:00:00.000Z', 1],
      ['2026-12-01T10:00:00.000Z', 1],
    ]);
  });
  it('clé présente mais valeur absente : ignorée', () => {
    const s: ListableStorage = { length: 1, key: () => `${RESCUE_PREFIX}x`, getItem: () => null };
    expect(listRescueCopies(s)).toEqual([]);
  });
});

describe('mergeProgress / restoreAll', () => {
  it('ajoute ce qui manque sans écraser la progression actuelle', () => {
    const current: Progress = {
      ...emptyProgress(),
      days: { '2026-12-10': day(1) },
      recapsSeen: ['2026-11'],
    };
    const rescued: Progress = {
      ...full(),
      days: { '2026-12-10': day(5), '2026-12-09': day(3) },
      recapsSeen: ['2026-11'],
      settings: { notifications: true },
    };
    const merged = mergeProgress(current, rescued);
    expect(merged.player).toEqual(player);
    expect(merged.days['2026-12-10']?.score).toBe(1);
    expect(merged.days['2026-12-09']?.score).toBe(3);
    expect(merged.chestsSeen).toEqual(['2026-12-W1']);
    expect(merged.recapsSeen).toEqual(['2026-11']);
    expect(merged.settings.notifications).toBe(true);
  });
  it('garde le joueur actuel et fusionne toutes les copies', () => {
    const current: Progress = {
      ...emptyProgress(),
      player: { name: 'Max', englishLevel: 'advanced' },
    };
    const copies = listRescueCopies(
      storage({
        [`${RESCUE_PREFIX}1`]: JSON.stringify(full()),
        [`${RESCUE_PREFIX}2`]: JSON.stringify({ days: { '2026-12-12': day(2) } }),
      }),
    );
    const all = restoreAll(current, copies);
    expect(all.player?.name).toBe('Max');
    expect(Object.keys(all.days).sort()).toEqual(['2026-12-10', '2026-12-12']);
  });
});

describe('clearAllProgress', () => {
  it('efface la progression et les copies, rien d’autre', () => {
    const data: Record<string, string> = {
      'coco:progress': '{}',
      [`${RESCUE_PREFIX}1`]: 'x',
      autre: 'garde',
    };
    const s = {
      get length() {
        return Object.keys(data).length;
      },
      key: (i: number) => Object.keys(data)[i] ?? null,
      getItem: (k: string) => data[k] ?? null,
      removeItem: (k: string) => {
        delete data[k];
      },
    };
    expect(clearAllProgress(s)).toBe(2);
    expect(Object.keys(data)).toEqual(['autre']);
  });
});
