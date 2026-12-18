/**
 * Glisser depuis le bord gauche pour revenir en arrière (en plus du bouton Retour) :
 * l'écran suit le doigt ; au-delà d'un tiers de geste, on « touche » le bouton Retour
 * de l'écran (même chemin, même transition). Écrans sans bouton Retour : rien.
 */
const EDGE = 28; // px depuis le bord gauche
const GO = 90; // px tirés pour valider

let start: { x: number; y: number } | null = null;
let dx = 0;
let screen: HTMLElement | null = null;
let horizontal = false;

const backButton = () => document.querySelector<HTMLButtonElement>('[data-back]');

function begin(e: TouchEvent) {
  const t = e.touches[0];
  if (!t || e.touches.length > 1 || t.clientX > EDGE) return;
  if (!backButton() || document.querySelector('.sheet')) return;
  start = { x: t.clientX, y: t.clientY };
  dx = 0;
  horizontal = false;
  screen = document.querySelector<HTMLElement>('.screen');
}

function move(e: TouchEvent) {
  const t = e.touches[0];
  if (!start || !t || !screen) return;
  const x = t.clientX - start.x;
  const y = t.clientY - start.y;
  if (!horizontal) {
    if (Math.abs(y) > Math.abs(x) && Math.abs(y) > 8) return void (start = null); // défilement
    if (x < 8) return;
    horizontal = true;
  }
  dx = Math.max(0, x);
  screen.style.transition = 'none';
  screen.style.transform = `translateX(${dx * 0.9}px)`;
  screen.style.boxShadow = '-12px 0 24px rgb(0 0 0 / 18%)';
}

function end() {
  const el = screen;
  const went = start && horizontal && dx > GO;
  start = null;
  screen = null;
  if (!el) return;
  if (went) {
    // L'écran reste décalé : la transition « retour » part de là où est le doigt.
    navigator.vibrate?.(10);
    backButton()?.click();
    return;
  }
  el.style.transition = 'transform 200ms cubic-bezier(0.2, 0.8, 0.2, 1)';
  el.style.transform = '';
  el.style.boxShadow = '';
}

export function initSwipeBack(): void {
  window.addEventListener('touchstart', begin, { passive: true });
  window.addEventListener('touchmove', move, { passive: true });
  window.addEventListener('touchend', end, { passive: true });
  window.addEventListener('touchcancel', end, { passive: true });
}
