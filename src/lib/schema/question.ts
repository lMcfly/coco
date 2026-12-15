/**
 * Schéma UNIQUE d'un fichier de questions (`public/questions/AAAA-MM-JJ.json`).
 * Partagé par l'app (validation au chargement) et les scripts (validation avant commit).
 * ⚠️ Zone sensible : tout changement casse les fichiers existants (voir ARCHITECTURE.md).
 */
import { z } from 'zod';
import { isDateKey } from '../core/dates';
import { ENGLISH_LEVELS, THEME_IDS } from '../core/themes';

export const QUESTIONS_PER_SET = 5;
export const CHOICES_PER_QUESTION = 4;
export const FINGERPRINT_MAX_WORDS = 8;

const text = (max: number) => z.string().trim().min(1).max(max);

const wordCount = (s: string): number => s.trim().split(/\s+/).filter(Boolean).length;

export const questionSchema = z
  .strictObject({
    id: text(40),
    question: text(300),
    choices: z.array(text(120)).length(CHOICES_PER_QUESTION),
    answer: z
      .number()
      .int()
      .min(0)
      .max(CHOICES_PER_QUESTION - 1),
    explanation: text(400),
    fingerprint: text(80).refine((f) => wordCount(f) <= FINGERPRINT_MAX_WORDS, {
      message: `Empreinte : ${FINGERPRINT_MAX_WORDS} mots maximum`,
    }),
    news: z.boolean(),
    translation: text(300).nullable(),
    /** Titre d'un article Wikipédia FR qui illustre la réponse (photo + texte, facultatif). */
    wiki: text(120).optional(),
    /** Photo Commons montrant la réponse : « File:nom exact » ou mots-clés anglais (facultatif). */
    photo: text(200).optional(),
  })
  .refine((q) => new Set(q.choices.map((c) => c.toLowerCase())).size === q.choices.length, {
    message: 'Les 4 choix doivent être différents',
    path: ['choices'],
  });

const setSchema = z.array(questionSchema).length(QUESTIONS_PER_SET);

const defaultSets = z.strictObject({ default: setSchema });
const englishSets = z.strictObject({
  beginner: setSchema,
  intermediate: setSchema,
  advanced: setSchema,
});

export const questionFileSchema = z
  .strictObject({
    date: z.string().refine(isDateKey, { message: 'Date AAAA-MM-JJ invalide' }),
    theme: z.enum(THEME_IDS),
    sets: z.union([defaultSets, englishSets]),
  })
  .superRefine(checkFileRules);

export type Question = z.infer<typeof questionSchema>;
export type QuestionFile = z.infer<typeof questionFileSchema>;
export type SetName = 'default' | (typeof ENGLISH_LEVELS)[number];

type RawFile = {
  date: string;
  theme: string;
  sets: Partial<Record<SetName, Question[]>>;
};

/** Règles qui croisent plusieurs champs : séries selon le thème, ids, empreintes, traductions. */
function checkFileRules(file: RawFile, ctx: z.RefinementCtx): void {
  const english = file.theme === 'anglais';
  const names = Object.keys(file.sets);
  const expected: string[] = english ? [...ENGLISH_LEVELS] : ['default'];
  if (names.length !== expected.length || !expected.every((n) => names.includes(n))) {
    ctx.addIssue({
      code: 'custom',
      path: ['sets'],
      message: `Séries attendues pour « ${file.theme} » : ${expected.join(', ')}`,
    });
    return;
  }
  const ids = new Set<string>();
  const prints = new Set<string>();
  for (const [name, questions] of Object.entries(file.sets)) {
    questions.forEach((q, i) => {
      const path = ['sets', name, i];
      const issue = (field: string, message: string) =>
        ctx.addIssue({ code: 'custom', path: [...path, field], message });
      if (!q.id.startsWith(`${file.date}-`)) issue('id', `L'id doit commencer par ${file.date}-`);
      if (ids.has(q.id)) issue('id', `Id en double : ${q.id}`);
      if (prints.has(normalizeFingerprint(q.fingerprint)))
        issue('fingerprint', 'Empreinte en double');
      if (english && q.translation === null)
        issue('translation', 'Traduction obligatoire (anglais)');
      if (!english && q.translation !== null)
        issue('translation', 'Traduction réservée au mois Anglais');
      ids.add(q.id);
      prints.add(normalizeFingerprint(q.fingerprint));
    });
  }
}

/** Empreinte normalisée : minuscules, sans accents ni ponctuation, espaces simples. */
export function normalizeFingerprint(fingerprint: string): string {
  return fingerprint
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

/** Valide un JSON inconnu ; renvoie le fichier typé ou la liste lisible des erreurs. */
export function parseQuestionFile(
  data: unknown,
): { ok: true; file: QuestionFile } | { ok: false; errors: string[] } {
  const result = questionFileSchema.safeParse(data);
  if (result.success) return { ok: true, file: result.data };
  const errors = result.error.issues.map((i) => `${i.path.join('.') || '(racine)'} : ${i.message}`);
  return { ok: false, errors };
}

/** Série à jouer : `default`, ou celle du niveau d'anglais du joueur. */
export function questionsFor(file: QuestionFile, level: SetName): Question[] {
  const sets: Partial<Record<SetName, Question[]>> = file.sets;
  const set = file.theme === 'anglais' ? sets[level] : sets.default;
  if (!set) throw new Error(`Série « ${level} » absente du ${file.date}`);
  return set;
}
