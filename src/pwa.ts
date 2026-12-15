import { registerSW } from 'virtual:pwa-register';

const HOUR_MS = 60 * 60 * 1000;

/**
 * Enregistre le service worker en mise à jour automatique.
 * Le navigateur ne cherche une nouvelle version qu'au chargement d'une page ; or une app
 * installée (iPhone surtout) est souvent juste « reprise » depuis l'arrière-plan.
 * On vérifie donc aussi à chaque retour au premier plan et toutes les heures :
 * la nouvelle version s'installe puis la page se recharge toute seule.
 */
export function setupPwa(): void {
  registerSW({
    immediate: true,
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
