/**
 * Déroulé d'un quiz (SPEC §4) : machine à états pure et immuable.
 * question → (réponse) → feedback → (suivant) → question … → finished.
 * Les transitions invalides (double appui, appui tardif) ne changent rien : l'état
 * d'origine est renvoyé tel quel, pour que l'UI reste robuste aux taps répétés.
 */

/** Seuil de réussite d'une journée : pièce gagnée à partir de 3/5. */
export const WIN_THRESHOLD = 3;

/** Ce dont le quiz a besoin d'une question (compatible avec le schéma zod). */
export interface QuizQuestion {
  readonly choices: readonly string[];
  readonly answer: number;
}

export type QuizPhase = 'question' | 'feedback' | 'finished';

export interface QuizState {
  /** Bonne réponse de chaque question, dans l'ordre. */
  readonly key: readonly number[];
  /** Choix du joueur, une entrée par question déjà répondue. */
  readonly picks: readonly number[];
  /** Question affichée (0-based). */
  readonly index: number;
  readonly phase: QuizPhase;
}

export interface QuizResult {
  readonly score: number;
  readonly total: number;
  readonly won: boolean;
}

export function startQuiz(questions: readonly QuizQuestion[]): QuizState {
  if (questions.length === 0) throw new Error('Quiz sans question');
  questions.forEach((q, i) => {
    if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.choices.length) {
      throw new Error(`Question ${i + 1} : bonne réponse hors des choix`);
    }
  });
  return { key: questions.map((q) => q.answer), picks: [], index: 0, phase: 'question' };
}

/** Le joueur choisit une réponse (index du choix). Ignoré hors de la phase question. */
export function pickAnswer(state: QuizState, choice: number): QuizState {
  if (state.phase !== 'question' || !Number.isInteger(choice) || choice < 0) return state;
  return { ...state, picks: [...state.picks, choice], phase: 'feedback' };
}

/** Bouton « Suivant » : question suivante, ou fin du quiz. Ignoré hors du feedback. */
export function nextQuestion(state: QuizState): QuizState {
  if (state.phase !== 'feedback') return state;
  const last = state.index + 1 >= state.key.length;
  return last
    ? { ...state, phase: 'finished' }
    : { ...state, index: state.index + 1, phase: 'question' };
}

/** La réponse donnée à la question affichée est-elle juste ? `null` si pas encore répondu. */
export function isCurrentCorrect(state: QuizState): boolean | null {
  const pick = state.picks[state.index];
  return pick === undefined ? null : pick === state.key[state.index];
}

/** Barre de progression : question n sur total (1-based). */
export function progress(state: QuizState): { current: number; total: number } {
  return { current: state.index + 1, total: state.key.length };
}

/** Nombre de bonnes réponses données jusqu'ici. */
export function currentScore(state: QuizState): number {
  return state.picks.filter((pick, i) => pick === state.key[i]).length;
}

export function isWinningScore(score: number): boolean {
  return score >= WIN_THRESHOLD;
}

/** Résultat final ; `null` tant que le quiz n'est pas terminé. */
export function quizResult(state: QuizState): QuizResult | null {
  if (state.phase !== 'finished') return null;
  const score = currentScore(state);
  return { score, total: state.key.length, won: isWinningScore(score) };
}

/** Une case par question : juste (true), fausse (false) ou pas encore répondue (null). */
export function answerTrail(state: QuizState): (boolean | null)[] {
  return state.key.map((answer, i) => (i < state.picks.length ? state.picks[i] === answer : null));
}

/** Bonnes réponses d'affilée, en finissant par la dernière réponse donnée. */
export function comboOf(state: QuizState): number {
  let combo = 0;
  for (let i = state.picks.length - 1; i >= 0 && state.picks[i] === state.key[i]; i -= 1) {
    combo += 1;
  }
  return combo;
}

/** Ce qu'il faut pour relire une question après le quiz. */
export type ReviewItem = {
  question: string;
  picked: string;
  right: string;
  ok: boolean;
  explanation: string;
};

/** Relecture des questions répondues : ma réponse, la bonne, l'explication. */
export function reviewOf(
  questions: readonly {
    question: string;
    choices: readonly string[];
    answer: number;
    explanation: string;
  }[],
  state: QuizState,
): ReviewItem[] {
  return state.picks.flatMap((pick, i) => {
    const q = questions[i];
    if (!q) return [];
    return [
      {
        question: q.question,
        picked: q.choices[pick] ?? '—',
        right: q.choices[q.answer] ?? '—',
        ok: pick === q.answer,
        explanation: q.explanation,
      },
    ];
  });
}

/**
 * Joker 50/50 : deux mauvaises réponses à masquer, choisies de façon stable (même question,
 * même graine → mêmes réponses masquées).
 */
export function fiftyFifty(answer: number, choices: number, seed: string): number[] {
  const wrong = Array.from({ length: choices }, (_, i) => i).filter((i) => i !== answer);
  const hash = [...seed].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 11);
  const keep = wrong[hash % wrong.length];
  return wrong.filter((i) => i !== keep).slice(0, 2);
}
