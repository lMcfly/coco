/** Taille du texte choisie dans les Réglages (préférence de l'appareil). */
import { loadPrefs, updatePrefs, type Prefs } from '../storage/prefs';

export type TextSize = Prefs['text'];

export const TEXT_SIZES: { id: TextSize; label: string; scale: number }[] = [
  { id: 'normal', label: 'Normal', scale: 1 },
  { id: 'large', label: 'Grand', scale: 1.12 },
  { id: 'xlarge', label: 'Très grand', scale: 1.25 },
];

function apply(size: TextSize): void {
  const scale = TEXT_SIZES.find((t) => t.id === size)?.scale ?? 1;
  document.documentElement.style.setProperty('--text-scale', String(scale));
}

export function initTextSize(): void {
  apply(loadPrefs(localStorage).text);
}

export function currentTextSize(): TextSize {
  return loadPrefs(localStorage).text;
}

export function setTextSize(size: TextSize): void {
  updatePrefs(localStorage, { text: size });
  apply(size);
}
