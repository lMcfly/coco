import { z } from 'zod';
import { normalizeFingerprint, type QuestionFile } from '../../src/lib/schema/question';

/** Seuil SPEC §8 : au-delà, deux empreintes testent le même fait. */
export const SIMILARITY_THRESHOLD = 0.8;
/** Nombre d'empreintes transmises au générateur (SPEC §8). */
export const HISTORY_PROMPT_LIMIT = 400;

export const historySchema = z.array(
  z.object({ d: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), f: z.string().min(1) }).strict(),
);
export type History = z.infer<typeof historySchema>;

/** Mots d'une empreinte normalisée (sans accents, minuscules). */
function words(fingerprint: string): Set<string> {
  return new Set(normalizeFingerprint(fingerprint).split(' ').filter(Boolean));
}

/** Similarité normalisée de mots (coefficient de Dice) entre 0 et 1. */
export function similarity(a: string, b: string): number {
  const wa = words(a);
  const wb = words(b);
  if (wa.size + wb.size === 0) return 1;
  let common = 0;
  for (const w of wa) if (wb.has(w)) common += 1;
  return (2 * common) / (wa.size + wb.size);
}

/** Empreintes du fichier trop proches de l'historique (hors entrées du même jour). */
export function findDuplicates(file: QuestionFile, history: History): string[] {
  const past = history.filter((h) => h.d !== file.date);
  const problems: string[] = [];
  for (const question of Object.values(file.sets).flat()) {
    const match = past.find((h) => similarity(h.f, question.fingerprint) > SIMILARITY_THRESHOLD);
    if (match) {
      problems.push(
        `${question.id} : « ${question.fingerprint} » déjà testé le ${match.d} (« ${match.f} »)`,
      );
    }
  }
  return problems;
}

/** Empreintes du fichier trop proches entre elles (même seuil que l'historique). */
export function findInternalDuplicates(file: QuestionFile): string[] {
  const questions = Object.values(file.sets).flat();
  const problems: string[] = [];
  questions.forEach((q, i) => {
    const twin = questions
      .slice(0, i)
      .find((o) => similarity(o.fingerprint, q.fingerprint) > SIMILARITY_THRESHOLD);
    if (twin)
      problems.push(
        `${q.id} : « ${q.fingerprint} » trop proche de ${twin.id} (« ${twin.fingerprint} »)`,
      );
  });
  return problems;
}

/** Historique avec les empreintes du fichier (remplace celles du même jour : relance idempotente). */
export function appendHistory(history: History, file: QuestionFile): History {
  const kept = history.filter((h) => h.d !== file.date);
  const added = Object.values(file.sets)
    .flat()
    .map((q) => ({ d: file.date, f: q.fingerprint }));
  // Trié par date (tri stable) : les « plus récentes » du prompt restent les bonnes.
  return [...kept, ...added].sort((a, b) => a.d.localeCompare(b.d));
}

/** Texte pour le prompt : les empreintes les plus récentes, une par ligne. */
export function historyForPrompt(history: History, limit = HISTORY_PROMPT_LIMIT): string {
  return history
    .slice(-limit)
    .map((h) => h.f)
    .join('\n');
}
