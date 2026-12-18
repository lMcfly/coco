import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  answerTrail,
  comboOf,
  currentScore,
  isCurrentCorrect,
  isWinningScore,
  nextQuestion,
  pickAnswer,
  progress,
  quizResult,
  fiftyFifty,
  reviewOf,
  startQuiz,
  WIN_THRESHOLD,
  type QuizQuestion,
  type QuizState,
} from '../src/lib/core/quiz';
import { parseQuestionFile, questionsFor } from '../src/lib/schema/question';

const q = (answer: number): QuizQuestion => ({ choices: ['a', 'b', 'c', 'd'], answer });
const FIVE = [q(0), q(1), q(2), q(3), q(1)];

/** Joue tout le quiz avec les choix donnés. */
function play(questions: QuizQuestion[], picks: number[]): QuizState {
  return picks.reduce((s, p) => nextQuestion(pickAnswer(s, p)), startQuiz(questions));
}

describe('startQuiz', () => {
  it('commence à la question 1/5, sans réponse', () => {
    const s = startQuiz(FIVE);
    expect(s.phase).toBe('question');
    expect(progress(s)).toEqual({ current: 1, total: 5 });
    expect(isCurrentCorrect(s)).toBeNull();
    expect(currentScore(s)).toBe(0);
    expect(quizResult(s)).toBeNull();
  });
  it('refuse un quiz vide ou une bonne réponse hors des choix', () => {
    expect(() => startQuiz([])).toThrow(/sans question/);
    expect(() => startQuiz([q(0), q(4)])).toThrow(/Question 2/);
    expect(() => startQuiz([q(-1)])).toThrow(/hors des choix/);
    expect(() => startQuiz([q(1.5)])).toThrow(/hors des choix/);
  });
  it('fonctionne avec un vrai fichier de questions', () => {
    const json: unknown = JSON.parse(
      readFileSync(new URL('./fixtures/questions/anglais.json', import.meta.url), 'utf8'),
    );
    const parsed = parseQuestionFile(json);
    if (!parsed.ok) throw new Error(parsed.errors.join());
    const questions = questionsFor(parsed.file, 'advanced');
    const s = play(
      questions,
      questions.map((x) => x.answer),
    );
    expect(quizResult(s)).toEqual({ score: 5, total: 5, won: true });
  });
});

describe('déroulé', () => {
  it('réponse juste → feedback positif, puis question suivante', () => {
    let s = pickAnswer(startQuiz(FIVE), 0);
    expect(s.phase).toBe('feedback');
    expect(isCurrentCorrect(s)).toBe(true);
    expect(currentScore(s)).toBe(1);
    s = nextQuestion(s);
    expect(s.phase).toBe('question');
    expect(progress(s)).toEqual({ current: 2, total: 5 });
    expect(isCurrentCorrect(s)).toBeNull();
  });
  it('réponse fausse → feedback négatif', () => {
    const s = pickAnswer(startQuiz(FIVE), 3);
    expect(isCurrentCorrect(s)).toBe(false);
    expect(currentScore(s)).toBe(0);
  });
  it('après la 5e réponse, « Suivant » termine le quiz', () => {
    let s = startQuiz(FIVE);
    for (let i = 0; i < 4; i++) s = nextQuestion(pickAnswer(s, 0));
    s = pickAnswer(s, 0);
    expect(progress(s)).toEqual({ current: 5, total: 5 });
    expect(quizResult(s)).toBeNull();
    s = nextQuestion(s);
    expect(s.phase).toBe('finished');
    expect(quizResult(s)).not.toBeNull();
  });
  it('ne modifie jamais l’état reçu (immuable)', () => {
    const s0 = startQuiz(FIVE);
    const frozen = JSON.stringify(s0);
    nextQuestion(pickAnswer(s0, 2));
    expect(JSON.stringify(s0)).toBe(frozen);
  });
});

describe('robustesse aux taps répétés', () => {
  it('une seule réponse par question (double tap ignoré)', () => {
    const s1 = pickAnswer(startQuiz(FIVE), 0);
    expect(pickAnswer(s1, 2)).toBe(s1);
  });
  it('« Suivant » ignoré avant d’avoir répondu', () => {
    const s0 = startQuiz(FIVE);
    expect(nextQuestion(s0)).toBe(s0);
  });
  it('rien ne bouge une fois le quiz fini', () => {
    const end = play(FIVE, [0, 1, 2, 3, 1]);
    expect(pickAnswer(end, 0)).toBe(end);
    expect(nextQuestion(end)).toBe(end);
  });
  it('choix invalide ignoré', () => {
    const s0 = startQuiz(FIVE);
    expect(pickAnswer(s0, -1)).toBe(s0);
    expect(pickAnswer(s0, 0.5)).toBe(s0);
  });
});

describe('score et réussite', () => {
  it.each([
    [[0, 1, 2, 3, 1], 5, true],
    [[0, 1, 2, 0, 0], 3, true],
    [[0, 1, 0, 0, 0], 2, false],
    [[3, 3, 3, 0, 0], 0, false],
  ])('réponses %j → %i/5, gagné : %s', (picks, score, won) => {
    expect(quizResult(play(FIVE, picks))).toEqual({ score, total: 5, won });
  });
  it('seuil de réussite à 3', () => {
    expect(WIN_THRESHOLD).toBe(3);
    expect(isWinningScore(2)).toBe(false);
    expect(isWinningScore(3)).toBe(true);
  });
});

describe('parcours et série', () => {
  const state = (picks: number[]): QuizState => ({
    key: [0, 1, 2, 3, 0],
    picks,
    index: picks.length,
    phase: 'question',
  });
  it('une case par question', () => {
    expect(answerTrail(state([]))).toEqual([null, null, null, null, null]);
    expect(answerTrail(state([0, 2, 2]))).toEqual([true, false, true, null, null]);
  });
  it('bonnes réponses d’affilée jusqu’à la dernière', () => {
    expect(comboOf(state([]))).toBe(0);
    expect(comboOf(state([0, 1, 2]))).toBe(3);
    expect(comboOf(state([0, 2, 2, 3]))).toBe(2);
    expect(comboOf(state([0, 1, 1]))).toBe(0);
  });
});

describe('reviewOf', () => {
  const qs = [
    { question: 'Q1', choices: ['a', 'b', 'c', 'd'], answer: 1, explanation: 'E1' },
    { question: 'Q2', choices: ['a', 'b', 'c', 'd'], answer: 0, explanation: 'E2' },
  ];
  it('liste ma réponse et la bonne', () => {
    let s = startQuiz(qs as never);
    s = pickAnswer(s, 1);
    s = nextQuestion(s);
    s = pickAnswer(s, 3);
    expect(reviewOf(qs, s)).toEqual([
      { question: 'Q1', picked: 'b', right: 'b', ok: true, explanation: 'E1' },
      { question: 'Q2', picked: 'd', right: 'a', ok: false, explanation: 'E2' },
    ]);
  });
  it('ignore ce qui manque', () => {
    const s = { key: [0, 0], picks: [9, 0], index: 1, phase: 'feedback' as const };
    expect(reviewOf(qs.slice(0, 1), s)).toEqual([
      { question: 'Q1', picked: '—', right: 'b', ok: false, explanation: 'E1' },
    ]);
    const odd = [{ ...qs[0]!, answer: 7 }];
    expect(reviewOf(odd, { ...s, picks: [0] })[0]?.right).toBe('—');
  });
});

describe('fiftyFifty', () => {
  it('masque deux mauvaises réponses, stable', () => {
    for (const seed of ['a', 'b', 'c', '2026-12-18-3']) {
      const hidden = fiftyFifty(2, 4, seed);
      expect(hidden).toHaveLength(2);
      expect(hidden).not.toContain(2);
      expect(fiftyFifty(2, 4, seed)).toEqual(hidden);
    }
  });
});
