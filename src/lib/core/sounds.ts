/**
 * Sons de Coco, synthétisés (aucun fichier audio) : chaque son = quelques notes douces.
 * Pur : décrit les notes ; la lecture (Web Audio) est dans ui/sound.
 */
export type Note = {
  /** Fréquence (Hz). */
  freq: number;
  /** Départ (s) après le déclenchement. */
  at: number;
  /** Durée (s). */
  dur: number;
  /** Volume relatif 0–1. */
  gain: number;
  wave: 'sine' | 'triangle' | 'square';
};

export type SoundName = 'correct' | 'wrong' | 'win' | 'lose' | 'chest';

/** Fréquence d'une note (demi-tons depuis le la 440 Hz). */
export function pitch(semitones: number): number {
  return Math.round(440 * 2 ** (semitones / 12) * 100) / 100;
}

const n = (semi: number, at: number, dur: number, gain = 1, wave: Note['wave'] = 'triangle') => ({
  freq: pitch(semi),
  at,
  dur,
  gain,
  wave,
});

/** Arpège montant (do mi sol do…) à partir d'un demi-ton donné. */
function arpeggio(from: number, steps: number[], gap: number, dur: number): Note[] {
  return steps.map((s, i) => n(from + s, i * gap, dur, 1 - i * 0.08));
}

export const SOUNDS: Record<SoundName, Note[]> = {
  correct: [n(7, 0, 0.12, 0.8), n(12, 0.08, 0.22)],
  wrong: [n(-14, 0, 0.18, 0.7, 'sine'), n(-17, 0.12, 0.28, 0.6, 'sine')],
  win: [...arpeggio(3, [0, 4, 7, 12], 0.09, 0.3), n(15, 0.4, 0.6, 0.5, 'sine')],
  lose: [n(-5, 0, 0.25, 0.6, 'sine'), n(-9, 0.2, 0.45, 0.5, 'sine')],
  chest: arpeggio(10, [0, 5, 9, 12, 17, 21], 0.06, 0.35),
};

/**
 * Bonne réponse en série : même petit motif, monté d'un ton par réponse de la série
 * (plafonné), pour sentir la série grimper.
 */
export function comboSound(combo: number): Note[] {
  const lift = Math.min(Math.max(combo - 1, 0), 4) * 2;
  return SOUNDS.correct.map((note) => ({
    ...note,
    freq: Math.round(note.freq * 2 ** (lift / 12) * 100) / 100,
  }));
}
