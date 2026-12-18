/** Durées d'animation JS (transitions Svelte) alignées sur tokens.css, nulles si mouvement réduit. */
export const reduced = (): boolean =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

export const DUR = { fast: 150, base: 250, slow: 400 } as const;

export function ms(duration: number): number {
  return reduced() ? 0 : duration;
}

/** Petit retour tactile (Android ; ignoré ailleurs). */
export function haptic(pattern: number | number[] = 12): void {
  if (!reduced()) navigator.vibrate?.(pattern);
}
