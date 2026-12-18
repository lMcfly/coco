/**
 * Transitions entre écrans avec l'API View Transitions (Chrome 111+, Safari 18+) :
 * l'écran glisse vers la gauche en avançant, vers la droite en revenant. Sans l'API
 * (ou en mouvement réduit), le changement est immédiat et Svelte fait son simple fondu.
 */
import { flushSync } from 'svelte';
import { reduced } from './motion';

export function hasViewTransitions(): boolean {
  return typeof document !== 'undefined' && 'startViewTransition' in document && !reduced();
}

/** Profondeur d'un écran : on « revient » quand elle diminue. */
const DEPTH: Record<string, number> = { home: 0, onboarding: 0, recap: 0, month: 2, result: 2 };
const depthOf = (name: string): number => DEPTH[name] ?? 1;

export function navigate(from: string, to: string, update: () => void): void {
  if (!hasViewTransitions()) return update();
  document.documentElement.dataset.nav = depthOf(to) < depthOf(from) ? 'back' : 'forward';
  document.startViewTransition(() => flushSync(update));
}
