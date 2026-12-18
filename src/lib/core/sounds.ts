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

/**
 * Thème de l'easter egg : boucle arcade originale (ré mineur, ondes carrées, 160 bpm).
 * La mélodie tourne autour du ré et finit sur un triton tenu ; la basse, en octaves,
 * descend par demi-tons (ré → si♭ → la → sol♯).
 */
const STEP = 60 / 160 / 4; // une double croche
const square = (semi: number, pos: number, len: number, gain: number): Note =>
  n(semi, pos * STEP, len * STEP * 0.9, gain, 'square');

// [demi-tons depuis la 440, position, durée] en doubles croches.
const MELODY = [
  [-7, 0, 1],
  [-7, 1, 1],
  [-4, 2, 2],
  [-5, 4, 1],
  [-7, 5, 1],
  [-8, 6, 2],
  [-7, 8, 2],
  [-12, 10, 2],
  [-11, 12, 1],
  [-12, 13, 1],
  [-13, 14, 2],
  [-4, 16, 1],
  [-4, 17, 1],
  [-5, 18, 2],
  [-7, 20, 2],
  [-8, 22, 2],
  [-7, 24, 2],
  [-5, 26, 1],
  [-4, 27, 1],
  [-1, 28, 4],
] as const;
// Fondamentale de chaque paire de croches (grave puis octave).
const BASS_ROOTS = [-31, -31, -31, -31, -35, -35, -36, -37] as const;

export const DREAD_LOOP_LENGTH = 32 * STEP;
export const DREAD_LOOP: Note[] = [
  ...MELODY.map(([semi, pos, len]) => square(semi, pos, len, 0.45)),
  ...BASS_ROOTS.flatMap((root, i) => [
    square(root, i * 4, 2, 0.6),
    square(root + 12, i * 4 + 2, 2, 0.4),
  ]),
];
