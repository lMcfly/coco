import { describe, expect, it } from 'vitest';
import { comboSound, pitch, SOUNDS } from '../src/lib/core/sounds';
import { ICON_VERSION, loadPrefs, PREFS_KEY, updatePrefs } from '../src/lib/storage/prefs';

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
    const d = {
      sounds: true,
      icon: 0,
      achievements: [],
      text: 'normal',
      skin: 'theme',
      installAsked: '',
      weekSeen: '',
      survival: { best: 0, lastDay: '', lastScore: 0 },
      friends: [],
    };
    expect(loadPrefs(memory())).toEqual(d);
    expect(loadPrefs(memory('pas du json'))).toEqual(d);
    expect(loadPrefs(memory('null'))).toEqual(d);
    expect(
      loadPrefs(memory('{"sounds":"oui","icon":"x","achievements":3,"text":"géant"}')),
    ).toEqual(d);
  });
  it('enregistre et relit', () => {
    const s = memory();
    updatePrefs(s, { sounds: false });
    const want = {
      sounds: false,
      icon: ICON_VERSION,
      achievements: ['first'],
      text: 'large',
      skin: 'theme',
      installAsked: '',
      weekSeen: '',
      survival: { best: 0, lastDay: '', lastScore: 0 },
      friends: [],
    };
    expect(updatePrefs(s, { icon: ICON_VERSION, achievements: ['first'], text: 'large' })).toEqual(
      want,
    );
    expect(loadPrefs(s)).toEqual(want);
  });
  it('stockage bloqué : ne plante pas', () => {
    const s = {
      getItem: () => null,
      setItem: () => {
        throw new Error('plein');
      },
    };
    expect(updatePrefs(s, { sounds: false }).sounds).toBe(false);
  });
});

describe('thème de l’easter egg', () => {
  it('reste dans la boucle, en ondes carrées', async () => {
    const { DREAD_LOOP, DREAD_LOOP_LENGTH } = await import('../src/lib/core/sounds');
    expect(DREAD_LOOP.length).toBeGreaterThan(30);
    for (const note of DREAD_LOOP) {
      expect(note.wave).toBe('square');
      expect(note.at + note.dur).toBeLessThanOrEqual(DREAD_LOOP_LENGTH);
    }
  });
});
