import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  normalizeFingerprint,
  parseQuestionFile,
  questionsFor,
  type QuestionFile,
} from '../src/lib/schema/question';
import { isThemeId } from '../src/lib/core/themes';

const fixtures = new URL('./fixtures/questions/', import.meta.url);
const load = (name: string): QuestionFile =>
  JSON.parse(readFileSync(new URL(name, fixtures), 'utf8')) as QuestionFile;
const clone = <T>(v: T): T => structuredClone(v);

function errorsOf(data: unknown): string[] {
  const r = parseQuestionFile(data);
  return r.ok ? [] : r.errors;
}

describe('fichiers d’exemple', () => {
  it.each(['finance.json', 'anglais.json'])('%s est valide', (name) => {
    expect(errorsOf(load(name))).toEqual([]);
  });

  it('bonne réponse à des positions variées', () => {
    const answers = load('finance.json').sets.default?.map((q) => q.answer) ?? [];
    expect(new Set(answers).size).toBeGreaterThanOrEqual(3);
  });
});

describe('règles du schéma', () => {
  const fin = () => clone(load('finance.json'));
  const firstQ = (f: QuestionFile) => f.sets.default![0]!;

  it('refuse un JSON qui n’est pas un objet', () => {
    expect(errorsOf(null)[0]).toMatch(/\(racine\)/);
  });
  it('refuse une date impossible', () => {
    expect(errorsOf({ ...fin(), date: '2026-02-30' }).join()).toMatch(/Date/);
  });
  it('refuse un thème inconnu', () => {
    expect(errorsOf({ ...fin(), theme: 'sport' }).join()).toMatch(/theme/);
  });
  it('exige exactement 5 questions', () => {
    const f = fin();
    f.sets.default!.pop();
    expect(errorsOf(f).join()).toMatch(/sets/);
  });
  it('exige 4 choix différents', () => {
    const f = fin();
    firstQ(f).choices = ['A', 'B', 'C'];
    expect(errorsOf(f).join()).toMatch(/choices/);
    firstQ(f).choices = ['A', 'B', 'C', 'a'];
    expect(errorsOf(f).join()).toMatch(/différents/);
  });
  it('réponse entre 0 et 3', () => {
    const f = fin();
    firstQ(f).answer = 4;
    expect(errorsOf(f).join()).toMatch(/answer/);
  });
  it('empreinte de 8 mots max', () => {
    const f = fin();
    firstQ(f).fingerprint = 'un deux trois quatre cinq six sept huit neuf';
    expect(errorsOf(f).join()).toMatch(/8 mots/);
  });
  it('refuse un champ inconnu ou un texte vide', () => {
    const f = fin();
    (firstQ(f) as unknown as Record<string, unknown>).extra = 1;
    firstQ(f).explanation = '   ';
    const errors = errorsOf(f).join();
    expect(errors).toMatch(/extra/);
    expect(errors).toMatch(/explanation/);
  });
  it('id préfixé par la date et unique', () => {
    const f = fin();
    firstQ(f).id = 'x-1';
    f.sets.default![2]!.id = f.sets.default![1]!.id;
    const errors = errorsOf(f).join();
    expect(errors).toMatch(/commencer par 2026-12-15-/);
    expect(errors).toMatch(/Id en double/);
  });
  it('empreintes uniques (accents et casse ignorés)', () => {
    const f = fin();
    f.sets.default![1]!.fingerprint = firstQ(f).fingerprint.toUpperCase();
    expect(errorsOf(f).join()).toMatch(/Empreinte en double/);
  });
  it('traduction interdite hors mois Anglais', () => {
    const f = fin();
    firstQ(f).translation = 'Traduction';
    expect(errorsOf(f).join()).toMatch(/réservée au mois Anglais/);
  });
  it('mois Anglais : 3 séries et traductions obligatoires', () => {
    const en = clone(load('anglais.json'));
    en.sets.beginner![0]!.translation = null;
    expect(errorsOf(en).join()).toMatch(/Traduction obligatoire/);
    expect(errorsOf({ ...load('finance.json'), theme: 'anglais' }).join()).toMatch(
      /beginner, intermediate, advanced/,
    );
    expect(errorsOf({ ...load('anglais.json'), theme: 'culture' }).join()).toMatch(
      /attendues pour « culture » : default/,
    );
  });
});

describe('questionsFor', () => {
  it('thème classique : toujours la série default', () => {
    const f = load('finance.json');
    expect(questionsFor(f, 'advanced')).toBe(f.sets.default);
  });
  it('mois Anglais : la série du niveau', () => {
    const f = load('anglais.json');
    expect(questionsFor(f, 'intermediate')[0]?.id).toBe('2026-12-14-i1');
    expect(() => questionsFor(f, 'default')).toThrow(/absente/);
  });
});

describe('normalizeFingerprint', () => {
  it('minuscules, sans accents ni ponctuation', () => {
    expect(normalizeFingerprint('  Déflation : baisse   GÉNÉRALE des prix ! ')).toBe(
      'deflation baisse generale des prix',
    );
  });
});

describe('themes', () => {
  it('isThemeId', () => {
    expect(isThemeId('pop')).toBe(true);
    expect(isThemeId('sport')).toBe(false);
  });
});

describe('public/questions/', () => {
  it('chaque fichier publié est valide et nommé selon sa date', () => {
    const dir = new URL('../public/questions/', import.meta.url);
    if (!existsSync(dir)) return; // dossier créé à la Phase 4
    const files = readdirSync(dir).filter((f) => f.endsWith('.json'));
    for (const name of files) {
      const data = JSON.parse(readFileSync(new URL(name, dir), 'utf8')) as QuestionFile;
      expect(errorsOf(data), name).toEqual([]);
      expect(`${data.date}.json`).toBe(name);
    }
  });
});
