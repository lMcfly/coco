import { describe, expect, it } from 'vitest';
import {
  CURRENT_VERSION,
  emptyProgress,
  loadProgress,
  markChestSeen,
  parseProgress,
  recordDay,
  jokersLeft,
  recordBonus,
  recordRepair,
  saveProgress,
  setNotifications,
  setPlayer,
  markRecapSeen,
  STORAGE_KEY,
  type KeyValueStorage,
} from '../src/lib/storage/progress';
import { migrateToCurrent } from '../src/lib/storage/migrations';
import { buildRoad } from '../src/lib/core/road';
import { computeStreak } from '../src/lib/core/streak';

const NOW = new Date('2026-12-15T09:00:00Z');

function fakeStorage(initial: Record<string, string> = {}, failOnWrite = false) {
  const data = new Map(Object.entries(initial));
  const storage: KeyValueStorage = {
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => {
      if (failOnWrite) throw new DOMException('Quota', 'QuotaExceededError');
      data.set(k, v);
    },
  };
  return { storage, data };
}

describe('modifications', () => {
  it('joueur : prénom nettoyé et validé', () => {
    const p = setPlayer(emptyProgress(), '  Léa ', 'intermediate');
    expect(p.player).toEqual({ name: 'Léa', englishLevel: 'intermediate' });
    expect(() => setPlayer(emptyProgress(), '   ', 'beginner')).toThrow();
    expect(() => setPlayer(emptyProgress(), 'x'.repeat(31), 'beginner')).toThrow();
  });

  it('un seul essai par jour', () => {
    const p = recordDay(emptyProgress(), '2026-12-15', 4, NOW);
    expect(p.days['2026-12-15']).toEqual({ score: 4, playedAt: '2026-12-15T09:00:00.000Z' });
    expect(() => recordDay(p, '2026-12-15', 5, NOW)).toThrow(/déjà été joué/);
    expect(() => recordDay(emptyProgress(), '2026-12-15', 6, NOW)).toThrow();
  });

  it('réparation réussie : pièce gagnée, heure de jeu d’origine gardée', () => {
    const p = recordDay(emptyProgress(), '2026-12-10', 1, new Date('2026-12-10T08:00:00Z'));
    const { progress, repaired } = recordRepair(p, '2026-12-10', '2026-12-15', 4, NOW);
    expect(repaired).toBe(true);
    expect(progress.days['2026-12-10']).toEqual({
      score: 4,
      playedAt: '2026-12-10T08:00:00.000Z',
      repairedOn: '2026-12-15',
    });
  });

  it('réparation d’un jour manqué ; tentative ratée sans effet', () => {
    const missed = recordRepair(emptyProgress(), '2026-12-12', '2026-12-15', 3, NOW);
    expect(missed.progress.days['2026-12-12']?.playedAt).toBe(NOW.toISOString());
    const failed = recordRepair(emptyProgress(), '2026-12-12', '2026-12-15', 2, NOW);
    expect(failed).toEqual({ progress: emptyProgress(), repaired: false });
    expect(() => recordRepair(emptyProgress(), '2026-12-01', '2026-12-15', 5, NOW)).toThrow();
  });

  it('coffres vus et notifications', () => {
    const p = markChestSeen(emptyProgress(), '2026-12-W1');
    expect(markChestSeen(p, '2026-12-W1')).toBe(p);
    expect(p.chestsSeen).toEqual(['2026-12-W1']);
    expect(setNotifications(p, true).settings.notifications).toBe(true);
  });

  it('immuable', () => {
    const p = emptyProgress();
    recordDay(p, '2026-12-15', 3, NOW);
    expect(p).toEqual(emptyProgress());
  });

  it('se combine avec la route et la série (statuts recalculés)', () => {
    let p = recordDay(emptyProgress(), '2026-12-14', 5, NOW);
    p = recordDay(p, '2026-12-15', 3, NOW);
    expect(computeStreak(p.days, '2026-12-15')).toEqual({ current: 2, best: 2 });
    expect(buildRoad('2026-12', '2026-12-15', p.days)[13]?.status).toBe('won');
  });
});

describe('lecture / écriture', () => {
  it('appareil neuf : progression vide', () => {
    expect(loadProgress(fakeStorage().storage)).toEqual({ progress: emptyProgress(), issue: null });
  });

  it('aller-retour', () => {
    const { storage } = fakeStorage();
    const p = setPlayer(recordDay(emptyProgress(), '2026-12-15', 4, NOW), 'Max', 'advanced');
    expect(saveProgress(storage, p)).toBe(true);
    expect(loadProgress(storage)).toEqual({ progress: p, issue: null });
  });

  it('données corrompues : mises de côté, jamais effacées', () => {
    const { storage, data } = fakeStorage({ [STORAGE_KEY]: '{oups' });
    const result = loadProgress(storage, NOW);
    expect(result).toEqual({ progress: emptyProgress(), issue: 'corrupt' });
    expect(data.get(`${STORAGE_KEY}:corrupt:2026-12-15T09:00:00.000Z`)).toBe('{oups');
    expect(data.get(STORAGE_KEY)).toBe('{oups');
  });

  it('données valides en JSON mais au mauvais format : corrompues', () => {
    const bad = JSON.stringify({ ...emptyProgress(), days: { '2026-02-30': { score: 1 } } });
    expect(loadProgress(fakeStorage({ [STORAGE_KEY]: bad }).storage).issue).toBe('corrupt');
    expect(loadProgress(fakeStorage({ [STORAGE_KEY]: 'null' }).storage).issue).toBe('corrupt');
  });

  it('version plus récente : lecture vide et écriture refusée', () => {
    const newer = JSON.stringify({ version: CURRENT_VERSION + 1 });
    const { storage } = fakeStorage({ [STORAGE_KEY]: newer });
    expect(loadProgress(storage).issue).toBe('newer-version');
    expect(() => saveProgress(storage, emptyProgress())).toThrow(/plus récente/);
  });

  it('après des données corrompues, on peut de nouveau sauvegarder', () => {
    const { storage } = fakeStorage({ [STORAGE_KEY]: '{oups' });
    expect(saveProgress(storage, emptyProgress())).toBe(true);
    expect(loadProgress(storage).issue).toBeNull();
  });

  it('stockage plein ou interdit : false, sans planter', () => {
    expect(saveProgress(fakeStorage({}, true).storage, emptyProgress())).toBe(false);
  });

  it('refuse d’écrire une progression invalide', () => {
    const bad = { ...emptyProgress(), chestsSeen: [''] };
    expect(() => saveProgress(fakeStorage().storage, bad)).toThrow();
  });

  it('parseProgress : message lisible', () => {
    expect(() => parseProgress({ version: 1 })).toThrow(/Progression invalide/);
  });
});

describe('migration réelle 1 → 2', () => {
  it('une progression v1 garde tout et gagne recapsSeen', () => {
    const v1 = {
      version: 1,
      player: { name: 'Léa', englishLevel: 'beginner' },
      days: { '2026-12-15': { score: 4, playedAt: '2026-12-15T09:00:00.000Z' } },
      chestsSeen: ['2026-12-W1'],
      settings: { notifications: false },
    };
    const { storage } = fakeStorage({ [STORAGE_KEY]: JSON.stringify(v1) });
    const { progress, issue } = loadProgress(storage);
    expect(issue).toBeNull();
    expect(progress).toEqual({ ...v1, version: 4, recapsSeen: [] });
  });
  it('markRecapSeen', () => {
    const p = markRecapSeen(emptyProgress(), '2026-11');
    expect(p.recapsSeen).toEqual(['2026-11']);
    expect(markRecapSeen(p, '2026-11')).toBe(p);
  });
});

describe('migrations', () => {
  const v1to2 = { 1: (d: Record<string, unknown>) => ({ ...d, version: 2, extra: true }) };

  it('applique les étapes jusqu’à la version cible', () => {
    expect(migrateToCurrent({ version: 1 }, 2, v1to2)).toEqual({ version: 2, extra: true });
  });
  it('rien à faire : version déjà à jour, sans version, ou pas un objet', () => {
    expect(migrateToCurrent({ version: 2 }, 2, v1to2)).toEqual({ version: 2 });
    expect(migrateToCurrent({ a: 1 }, 2, v1to2)).toEqual({ a: 1 });
    expect(migrateToCurrent(null, 2, v1to2)).toBeNull();
  });
  it('erreur si une étape manque', () => {
    expect(() => migrateToCurrent({ version: 0 }, 2, v1to2)).toThrow(/version 0/);
  });
  it('version actuelle sans migration nécessaire', () => {
    expect(migrateToCurrent(emptyProgress(), CURRENT_VERSION)).toEqual(emptyProgress());
  });
});

describe('v3 : réponses et bonus', () => {
  const NOW3 = new Date('2026-12-15T09:00:00Z');
  it('garde les réponses choisies', () => {
    const p = recordDay(emptyProgress(), '2026-12-15', 4, NOW3, [0, 1, 2, 3, 0]);
    expect(p.days['2026-12-15']?.picks).toEqual([0, 1, 2, 3, 0]);
    expect(
      recordDay(emptyProgress(), '2026-12-15', 4, NOW3).days['2026-12-15']?.picks,
    ).toBeUndefined();
  });
  it('bonus : une seule tentative, après le quiz', () => {
    const p = recordDay(emptyProgress(), '2026-12-13', 4, NOW3);
    const won = recordBonus(p, '2026-12-13', true);
    expect(won.days['2026-12-13']?.bonus).toBe(true);
    expect(recordBonus(won, '2026-12-13', false)).toBe(won);
    expect(recordBonus(p, '2026-12-14', true)).toBe(p);
  });
  it('réparation : garde réponses et bonus du jour', () => {
    let p = recordDay(emptyProgress(), '2026-12-13', 1, NOW3, [1, 1, 1, 1, 1]);
    p = recordBonus(p, '2026-12-13', false);
    const { progress } = recordRepair(p, '2026-12-13', '2026-12-15', 4, NOW3);
    expect(progress.days['2026-12-13']).toMatchObject({
      score: 4,
      picks: [1, 1, 1, 1, 1],
      bonus: false,
    });
  });
  it('migre une progression v2 et v3', () => {
    const v2 = { ...emptyProgress(), version: 2 };
    expect(migrateToCurrent(v2, 4)).toEqual({ ...v2, version: 4 });
  });
  it('joker : un par coffre, enregistré avec le jour, gardé à la réparation', () => {
    let p = { ...emptyProgress(), chestsSeen: ['a', 'b'] };
    expect(jokersLeft(p)).toBe(2);
    p = recordDay(p, '2026-12-13', 1, NOW3, [0, 0, 0, 0, 0], true);
    expect(jokersLeft(p)).toBe(1);
    expect(jokersLeft({ ...p, chestsSeen: [] })).toBe(0);
    const { progress } = recordRepair(p, '2026-12-13', '2026-12-15', 4, NOW3);
    expect(progress.days['2026-12-13']?.joker).toBe(true);
  });
});
