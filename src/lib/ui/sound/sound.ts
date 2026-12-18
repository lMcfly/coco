/** Lecture des sons de Coco (Web Audio, volume doux). Coupés si l'option est désactivée. */
import { comboSound, SOUNDS, type Note, type SoundName } from '../../core/sounds';
import { loadPrefs, updatePrefs } from '../../storage/prefs';

const VOLUME = 0.16;
let ctx: AudioContext | null = null;
let enabled = typeof localStorage === 'undefined' ? false : loadPrefs(localStorage).sounds;

export function soundsEnabled(): boolean {
  return enabled;
}

export function setSoundsEnabled(on: boolean): void {
  enabled = on;
  updatePrefs(localStorage, { sounds: on });
  if (on) play('correct');
}

function audio(): AudioContext | null {
  if (typeof AudioContext === 'undefined') return null;
  ctx ??= new AudioContext();
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function playNotes(notes: Note[], out?: AudioNode, offset = 0.01): void {
  const ac = enabled ? audio() : null;
  if (!ac) return;
  const start = ac.currentTime + offset;
  for (const note of notes) {
    const osc = ac.createOscillator();
    const amp = ac.createGain();
    const t = start + note.at;
    osc.type = note.wave;
    osc.frequency.value = note.freq;
    // Attaque très courte puis extinction douce : pas de « clic ».
    amp.gain.setValueAtTime(0, t);
    amp.gain.linearRampToValueAtTime(VOLUME * note.gain, t + 0.015);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + note.dur);
    osc.connect(amp).connect(out ?? ac.destination);
    osc.start(t);
    osc.stop(t + note.dur + 0.02);
  }
}

export function play(name: SoundName): void {
  playNotes(SOUNDS[name]);
}

/** Bonne réponse : le son monte avec la série en cours. */
export function playCorrect(combo: number): void {
  playNotes(comboSound(combo));
}

/** « Voix » de Coco quand il parle lettre par lettre : petit bip carré, un peu irrégulier. */
export function playBlip(seed: number): void {
  playNotes([{ freq: 150 + (seed % 3) * 12, at: 0, dur: 0.045, gain: 0.55, wave: 'square' }]);
}

/**
 * Joue une boucle jusqu'à l'arrêt (fonction renvoyée, qui coupe en fondu court).
 * Programmée une boucle à l'avance pour rester calée même si l'onglet ralentit.
 */
export function startLoop(notes: Note[], length: number): () => void {
  const ac = enabled ? audio() : null;
  if (!ac) return () => {};
  const bus = ac.createGain();
  bus.connect(ac.destination);
  let at = ac.currentTime + 0.05;
  const schedule = () => {
    playNotes(notes, bus, at - ac.currentTime);
    at += length;
  };
  schedule();
  schedule();
  const id = setInterval(schedule, length * 1000);
  return () => {
    clearInterval(id);
    bus.gain.setTargetAtTime(0, ac.currentTime, 0.04);
    setTimeout(() => bus.disconnect(), 300);
  };
}
