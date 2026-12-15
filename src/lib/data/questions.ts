/**
 * Chargement des données publiées (questions du jour, calendrier des thèmes).
 * Tout JSON est validé (zod) avant usage : un fichier invalide n'est jamais affiché.
 */
import type { DateKey } from '../core/dates';
import { scheduleProblems, type ThemeSchedule } from '../core/themes';
import { parseQuestionFile, type QuestionFile } from '../schema/question';

export type QuestionsResult =
  | { status: 'ok'; file: QuestionFile }
  | { status: 'missing' } // pas (encore) de fichier pour ce jour
  | { status: 'offline' } // réseau coupé et rien en cache
  | { status: 'invalid'; errors: string[] };

const url = (path: string) => `${import.meta.env.BASE_URL}${path}`;

export async function fetchQuestions(date: DateKey): Promise<QuestionsResult> {
  let response: Response;
  try {
    response = await fetch(url(`questions/${date}.json`), { cache: 'no-cache' });
  } catch {
    return { status: 'offline' };
  }
  if (response.status === 404) return { status: 'missing' };
  if (!response.ok) return { status: 'offline' };
  try {
    const parsed = parseQuestionFile(await response.json());
    if (!parsed.ok) return { status: 'invalid', errors: parsed.errors };
    if (parsed.file.date !== date) return { status: 'invalid', errors: ['date du fichier'] };
    return { status: 'ok', file: parsed.file };
  } catch {
    return { status: 'invalid', errors: ['JSON illisible'] };
  }
}

/** Calendrier des thèmes ; vide si indisponible (l'app reste utilisable). */
export async function fetchSchedule(): Promise<ThemeSchedule> {
  try {
    const response = await fetch(url('data/themes.json'), { cache: 'no-cache' });
    if (!response.ok) return {};
    const data: unknown = await response.json();
    return scheduleProblems(data).length === 0 ? (data as ThemeSchedule) : {};
  } catch {
    return {};
  }
}
