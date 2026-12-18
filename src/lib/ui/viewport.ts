/**
 * Verrouille l'affichage façon « app » : pas de zoom (pincement, double-tap, Ctrl+molette).
 * Complète la balise viewport (que Safari iOS ignore en partie) et le CSS global.
 */
export function lockViewport(): void {
  fitScreen();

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

/**
 * iPhone, app installée (barre d'état « translucide ») : iOS donne parfois à la page la
 * hauteur de l'écran MOINS la barre d'état, d'où une bande noire en bas. On impose la vraie
 * hauteur de l'écran (en points), recalculée à chaque rotation ou redimensionnement.
 */
function fitScreen(): void {
  const standalone =
    (navigator as Navigator & { standalone?: boolean }).standalone === true ||
    matchMedia('(display-mode: standalone)').matches;
  if (!standalone || !/iphone|ipod/i.test(navigator.userAgent)) return;
  const apply = () => {
    const portrait = matchMedia('(orientation: portrait)').matches;
    const full = portrait
      ? Math.max(screen.width, screen.height)
      : Math.min(screen.width, screen.height);
    // Jamais plus petit que ce que le navigateur donne déjà.
    const height = Math.max(full, window.innerHeight);
    document.documentElement.style.setProperty('--app-h', `${height}px`);
  };
  apply();
  window.addEventListener('resize', apply);
  window.addEventListener('orientationchange', () => setTimeout(apply, 300));
}

/** Mesures d'écran lisibles (Réglages) : aide à corriger un affichage mal calé à distance. */
export function screenInfo(): string {
  const probe = document.createElement('div');
  probe.style.cssText =
    'position:fixed;visibility:hidden;padding:var(--safe-t) var(--safe-r) var(--safe-b) var(--safe-l)';
  document.body.appendChild(probe);
  const cs = getComputedStyle(probe);
  const safe = [cs.paddingTop, cs.paddingBottom].map((v) => parseInt(v, 10)).join('/');
  probe.remove();
  return `écran ${screen.width}×${screen.height} · page ${innerWidth}×${innerHeight} · zones ${safe} · app ${getComputedStyle(document.body).height}`;
}
