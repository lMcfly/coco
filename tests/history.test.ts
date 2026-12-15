import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { parseQuestionFile, type QuestionFile } from '../src/lib/schema/question';
import {
  appendHistory,
  findDuplicates,
  findInternalDuplicates,
  historyForPrompt,
  historySchema,
  similarity,
  type History,
} from '../scripts/lib/history';

function fixture(name: string): QuestionFile {
  const raw: unknown = JSON.parse(readFileSync(`tests/fixtures/questions/${name}.json`, 'utf8'));
  const parsed = parseQuestionFile(raw);
  if (!parsed.ok) throw new Error(parsed.errors.join('\n'));
  return parsed.file;
}

describe('similarity', () => {
  it('vaut 1 pour des empreintes identiques à la casse et aux accents près', () => {
    expect(similarity('Taux directeur BCE', 'taux directeur bce')).toBe(1);
    expect(similarity('Élysée', 'elysee')).toBe(1);
  });
  it('vaut 0 sans mot commun', () => {
    expect(similarity('capitale australie', 'inflation définition')).toBe(0);
  });
  it('mesure la part de mots communs (Dice)', () => {
    expect(similarity('a b c d', 'a b c e')).toBe(0.75);
  });
  it('vaut 1 pour deux empreintes vides', () => {
    expect(similarity('', '…')).toBe(1);
  });
});

describe('findDuplicates', () => {
  const file = fixture('finance');
  const first = file.sets.default![0]!;

  it('signale une empreinte déjà testée un autre jour', () => {
    const history: History = [{ d: '2026-01-01', f: first.fingerprint }];
    const problems = findDuplicates(file, history);
    expect(problems).toHaveLength(1);
    expect(problems[0]).toContain(first.id);
  });
  it('ignore les entrées du même jour (relance idempotente)', () => {
    expect(findDuplicates(file, [{ d: file.date, f: first.fingerprint }])).toEqual([]);
  });
  it('accepte des faits proches mais différents (similarité ≤ 0.8)', () => {
    expect(findDuplicates(file, [{ d: '2026-01-01', f: 'zzz yyy' }])).toEqual([]);
  });
});

describe('appendHistory', () => {
  it('ajoute toutes les empreintes, séries anglaises comprises', () => {
    const file = fixture('anglais');
    expect(appendHistory([], file)).toHaveLength(15);
  });
  it('remplace les entrées existantes du même jour', () => {
    const file = fixture('finance');
    const history: History = [
      { d: '2026-01-01', f: 'ancien' },
      { d: file.date, f: 'à remplacer' },
    ];
    const next = appendHistory(history, file);
    expect(next).toHaveLength(6);
    expect(next.map((h) => h.f)).not.toContain('à remplacer');
  });
});

describe('appendHistory (ordre)', () => {
  it('garde l’historique trié par date même si un ancien jour est revalidé', () => {
    const file = fixture('finance');
    const next = appendHistory([{ d: '2099-01-01', f: 'futur' }], file);
    expect(next.at(-1)?.f).toBe('futur');
  });
});

describe('historyForPrompt', () => {
  it('garde les plus récentes, une par ligne', () => {
    const history: History = [
      { d: '2026-01-01', f: 'a' },
      { d: '2026-01-02', f: 'b' },
      { d: '2026-01-03', f: 'c' },
    ];
    expect(historyForPrompt(history, 2)).toBe('b\nc');
    expect(historyForPrompt([])).toBe('');
  });
});

describe('historySchema', () => {
  it('refuse une entrée mal formée', () => {
    expect(historySchema.safeParse([{ d: '2026-1-1', f: 'x' }]).success).toBe(false);
    expect(historySchema.safeParse([{ d: '2026-01-01', f: 'x' }]).success).toBe(true);
  });
});

describe('findInternalDuplicates', () => {
  it('accepte un fichier aux empreintes variées', () => {
    expect(findInternalDuplicates(fixture('anglais'))).toEqual([]);
  });
  it('signale deux empreintes très proches dans le même jour', () => {
    const file = fixture('finance');
    const [a, b] = file.sets.default!;
    const twin = {
      ...file,
      sets: { default: [a!, { ...b!, fingerprint: `${a!.fingerprint} !` }] },
    };
    const problems = findInternalDuplicates(twin);
    expect(problems).toHaveLength(1);
    expect(problems[0]).toContain(b!.id);
  });
});
