import { registerSW } from 'virtual:pwa-register';

/** Enregistre le service worker ; mise à jour automatique au prochain lancement. */
export function setupPwa(): void {
  registerSW({ immediate: true });
}
