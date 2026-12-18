import { describe, expect, it } from 'vitest';
import { comboSound, pitch, SOUNDS } from '../src/lib/core/sounds';
import { loadPrefs, PREFS_KEY, savePrefs } from '../src/lib/storage/prefs';

function memory(initial?: string) {
  const data = new Map<string, string>(initial === undefined ? [] : [[PREFS_KEY, initial]]);
  return {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
  };
}

describe('sons', () => {
  it('la 440 et octaves', () => {
    expect(pitch(0)).toBe(440);
    expect(pitch(12)).toBe(880);
  });
  it('chaque son a des notes douces et courtes', () => {
    for (const notes of Object.values(SOUNDS)) {
      expect(notes.length).toBeGreaterThan(0);
      for (const note of notes) {
        expect(note.gain).toBeGreaterThan(0);
        expect(note.gain).toBeLessThanOrEqual(1);
        expect(note.at + note.dur).toBeLessThan(1.2);
      }
    }
  });
  it('la série fait monter le son, avec un plafond', () => {
    const base = SOUNDS.correct[0]!.freq;
    expect(comboSound(0)[0]!.freq).toBe(base);
    expect(comboSound(1)[0]!.freq).toBe(base);
    expect(comboSound(2)[0]!.freq).toBeGreaterThan(base);
    expect(comboSound(5)[0]!.freq).toBe(comboSound(9)[0]!.freq);
  });
});

describe('préférences', () => {
  it('sons activés par défaut', () => {
    expect(loadPrefs(memory())).toEqual({ sounds: true });
    expect(loadPrefs(memory('pas du json'))).toEqual({ sounds: true });
    expect(loadPrefs(memory('null'))).toEqual({ sounds: true });
    expect(loadPrefs(memory('{"sounds":"oui"}'))).toEqual({ sounds: true });
  });
  it('enregistre et relit', () => {
    const s = memory();
    savePrefs(s, { sounds: false });
    expect(loadPrefs(s)).toEqual({ sounds: false });
  });
  it('stockage bloqué : ne plante pas', () => {
    const s = {
      getItem: () => null,
      setItem: () => {
        throw new Error('plein');
      },
    };
    expect(() => savePrefs(s, { sounds: false })).not.toThrow();
  });
});
