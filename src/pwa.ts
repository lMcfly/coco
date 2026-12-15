import { registerSW } from 'virtual:pwa-register';

const HOUR_MS = 60 * 60 * 1000;

let busy = false;
let pendingUpdate: (() => void) | null = null;

/**
 * Pendant un quiz, une mise à jour ne recharge pas l'app : elle attend la fin du quiz.
 * Appelé par l'écran du quiz (true en entrant, false en sortant).
 */
export function setBusy(value: boolean): void {
  busy = value;
  if (!busy && pendingUpdate) {
    const apply = pendingUpdate;
    pendingUpdate = null;
    apply();
  }
}

/**
 * Service worker en mode « prompt » : une nouvelle version est installée en arrière-plan,
 * puis appliquée (rechargement) dès que l'app n'est pas en plein quiz.
 * Le navigateur ne cherche une mise à jour qu'au chargement d'une page ; une app installée
 * étant souvent « reprise », on vérifie aussi au retour au premier plan et toutes les heures.
 */
export function setupPwa(): void {
  const updateSW = registerSW({
    immediate: true,
    onNeedRefresh() {
      const apply = () => void updateSW(true);
      if (busy) pendingUpdate = apply;
      else apply();
    },
    onRegisteredSW(_url, registration) {
      if (!registration) return;
      const check = () => {
        if (navigator.onLine) void registration.update().catch(() => undefined);
      };
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') check();
      });
      setInterval(check, HOUR_MS);
    },
  });
}
