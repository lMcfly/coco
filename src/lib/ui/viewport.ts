/**
 * Verrouille l'affichage façon « app » : pas de zoom (pincement, double-tap, Ctrl+molette).
 * Complète la balise viewport (que Safari iOS ignore en partie) et le CSS global.
 */
export function lockViewport(): void {
  const stop = (e: Event) => e.preventDefault();

  // Safari iOS : gestes de pincement.
  for (const type of ['gesturestart', 'gesturechange', 'gestureend']) {
    document.addEventListener(type, stop, { passive: false });
  }

  // Pincement à deux doigts (Android et iOS).
  document.addEventListener(
    'touchmove',
    (e) => {
      if (e.touches.length > 1) e.preventDefault();
    },
    { passive: false },
  );

  // Ordinateur : Ctrl/⌘ + molette.
  document.addEventListener(
    'wheel',
    (e) => {
      if (e.ctrlKey || e.metaKey) e.preventDefault();
    },
    { passive: false },
  );
}
