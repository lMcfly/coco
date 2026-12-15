import { describe, expect, it } from 'vitest';
import { ENGLISH_LEVEL_NAMES, ENGLISH_TEST, levelFromScore } from '../src/lib/core/english-test';

describe('mini-test d’anglais', () => {
  it('5 questions à 4 choix, réponse valide', () => {
    expect(ENGLISH_TEST).toHaveLength(5);
    for (const q of ENGLISH_TEST) {
      expect(q.choices).toHaveLength(4);
      expect(q.choices[q.answer]).toBeDefined();
    }
  });
  it.each([
    [0, 'beginner'],
    [1, 'beginner'],
    [2, 'intermediate'],
    [3, 'intermediate'],
    [4, 'advanced'],
    [5, 'advanced'],
  ] as const)('%i/5 → %s', (score, level) => {
    expect(levelFromScore(score)).toBe(level);
    expect(ENGLISH_LEVEL_NAMES[level]).toBeTruthy();
  });
});
