import { base64UrlToBytes } from '../core/push';

/** Détection des capacités de notification (SPEC §9–10). */
export function isIos(): boolean {
  return /iphone|ipad|ipod/i.test(navigator.userAgent);
}

/** L'app est-elle ouverte depuis l'écran d'accueil (PWA installée) ? */
export function isInstalled(): boolean {
  return (
    matchMedia('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

export function canNotify(): boolean {
  return 'Notification' in window && 'serviceWorker' in navigator && 'PushManager' in window;
}

/** Demande l'autorisation ; renvoie true si accordée. */
export async function askPermission(): Promise<boolean> {
  if (!canNotify()) return false;
  return (await Notification.requestPermission()) === 'granted';
}

/** Clé VAPID publique, injectée au build (variable de repo `VAPID_PUBLIC_KEY`). */
export const VAPID_PUBLIC_KEY: string = import.meta.env.VITE_VAPID_PUBLIC_KEY ?? '';

/** Abonne l'appareil (ou reprend l'abonnement existant) et renvoie le code à copier. */
export async function pushSubscriptionCode(): Promise<string> {
  const registration = await navigator.serviceWorker.ready;
  const existing = await registration.pushManager.getSubscription();
  const subscription =
    existing ??
    (await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: base64UrlToBytes(VAPID_PUBLIC_KEY),
    }));
  return JSON.stringify(subscription.toJSON());
}

/** Désabonne l'appareil (notifications désactivées). */
export async function unsubscribePush(): Promise<void> {
  if (!canNotify()) return;
  const registration = await navigator.serviceWorker.getRegistration();
  await (await registration?.pushManager.getSubscription())?.unsubscribe();
}
