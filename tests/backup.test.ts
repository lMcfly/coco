import { describe, expect, it } from 'vitest';
import {
  BACKUP_PREFIX,
  exportBackupCode,
  exportBackupJson,
  findBackupCode,
  importBackup,
  moveLink,
} from '../src/lib/storage/backup';
import { emptyProgress, recordDay, setPlayer } from '../src/lib/storage/progress';

const progress = setPlayer(
  recordDay(emptyProgress(), '2026-12-15', 4, new Date('2026-12-15T09:00:00Z')),
  'Zoé 🪙',
  'beginner',
);

describe('sauvegarde', () => {
  it('code : aller-retour, accents et emoji compris', () => {
    const code = exportBackupCode(progress);
    expect(code.startsWith(BACKUP_PREFIX)).toBe(true);
    expect(code).toMatch(/^COCO1\.[A-Za-z0-9_-]+$/); // copiable sans caractère spécial
    expect(importBackup(`  ${code}\n`)).toEqual(progress);
  });

  it('fichier JSON : aller-retour', () => {
    const json = exportBackupJson(progress);
    expect(JSON.parse(json)).toEqual(progress);
    expect(importBackup(json)).toEqual(progress);
  });

  it('lien de déménagement : adresse + sauvegarde en un seul copier', () => {
    const link = moveLink(progress, 'https://lmcfly.github.io/coco/');
    expect(link).toMatch(/^https:\/\/lmcfly\.github\.io\/coco\/#sauvegarde=COCO1\./);
    expect(findBackupCode(link)).toBe(exportBackupCode(progress));
    expect(importBackup(`Ouvre ça : ${link} merci`)).toEqual(progress);
    expect(findBackupCode('rien ici')).toBeNull();
  });

  it('progression vide', () => {
    expect(importBackup(exportBackupCode(emptyProgress()))).toEqual(emptyProgress());
  });

  it.each([
    ['texte quelconque', 'bonjour'],
    ['code abîmé', 'COCO1.@@@'],
    ['code tronqué', exportBackupCode(progress).slice(0, 40)],
    ['JSON au mauvais format', '{"version":1}'],
  ])('refuse : %s', (_label, input) => {
    expect(() => importBackup(input)).toThrow(/Sauvegarde illisible/);
  });

  it('refuse d’exporter une progression invalide', () => {
    expect(() => exportBackupCode({ ...progress, chestsSeen: [''] })).toThrow();
  });
});
