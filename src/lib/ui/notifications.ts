import { base64UrlToBytes, RELAY_URL, VAPID_PUBLIC_KEY } from '../core/push';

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

export { VAPID_PUBLIC_KEY } from '../core/push';

/** Envoie (ou retire) l'abonnement au relais ; true si le relais l'a accepté. */
async function relay(method: 'POST' | 'DELETE', body: unknown): Promise<boolean> {
  if (!RELAY_URL) return false;
  try {
    const res = await fetch(`${RELAY_URL}/subscriptions`, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export interface PushSetup {
  /** Code à coller à la main si le relais n'est pas joignable. */
  code: string;
  /** Inscrit automatiquement auprès du relais. */
  registered: boolean;
}

/** Abonne l'appareil (ou reprend l'abonnement existant) et l'inscrit sur le relais. */
export async function subscribePush(): Promise<PushSetup> {
  const registration = await navigator.serviceWorker.ready;
  const existing = await registration.pushManager.getSubscription();
  const subscription =
    existing ??
    (await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: base64UrlToBytes(VAPID_PUBLIC_KEY),
    }));
  const json = subscription.toJSON();
  return { code: JSON.stringify(json), registered: await relay('POST', json) };
}

/** Au lancement : réinscrit le téléphone (l'abonnement peut changer) si les notifs sont actives. */
export function syncPush(enabled: boolean): void {
  if (!enabled || !canNotify() || Notification.permission !== 'granted') return;
  void subscribePush().catch(() => undefined);
}

/** Désabonne l'appareil (notifications désactivées). */
export async function unsubscribePush(): Promise<void> {
  if (!canNotify()) return;
  const registration = await navigator.serviceWorker.getRegistration();
  const subscription = await registration?.pushManager.getSubscription();
  if (subscription) await relay('DELETE', { endpoint: subscription.endpoint });
  await subscription?.unsubscribe();
}
