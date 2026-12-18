import { describe, expect, it } from 'vitest';
import { answerTrail, APP_URL, challengeLine, shareText } from '../src/lib/core/share';

describe('partage du score', () => {
  it('série de pièces', () => {
    expect(answerTrail([true, false, true], 5)).toBe('🟡⚫🟡⚪⚪');
    expect(answerTrail([true, true, true, true, true, true], 5)).toBe('🟡🟡🟡🟡🟡');
  });
  it('phrase de défi selon le score', () => {
    expect(challengeLine(5, 5)).toContain('Sans faute');
    expect(challengeLine(4, 5)).toContain('Presque');
    expect(challengeLine(3, 5)).toContain('Tu fais mieux');
    expect(challengeLine(1, 5)).toContain('venge-moi');
  });
  it('message complet', () => {
    const text = shareText({
      name: 'Léa',
      dateLabel: 'jeudi 18 décembre',
      theme: 'Pop culture',
      score: 4,
      total: 5,
      answers: [true, true, false, true, true],
    });
    expect(text.split('\n')).toEqual([
      '🪙 Léa sur Coco — jeudi 18 décembre · Pop culture',
      '🟡🟡⚫🟡🟡 4/5',
      'Presque parfait… à toi de jouer !',
      APP_URL,
    ]);
    const anon = shareText({
      name: null,
      dateLabel: 'x',
      theme: null,
      score: 0,
      total: 5,
      answers: [],
    });
    expect(anon.split('\n')[0]).toBe('🪙 Coco — x');
  });
});

describe('shareText avec classement', () => {
  it('ajoute la carte avant le lien', () => {
    const text = shareText({
      name: null,
      dateLabel: 'jeudi',
      theme: null,
      score: 1,
      total: 5,
      answers: [true],
      rank: 'COCO-R1.abc',
    });
    expect(text).toContain('🏆 Classement : COCO-R1.abc\nhttps://');
  });
});
