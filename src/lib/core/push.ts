/** Notifications du matin (SPEC §10) : logique pure partagée par l'app et `scripts/notify.ts`. */
import { parisParts } from './dates';

/** Heure d'envoi (heure de Paris). Le cron tourne à 7h et 8h UTC ; un seul passage tombe à 9h. */
export const NOTIFY_HOUR = 9;
/**
 * Clé VAPID PUBLIQUE (publique par nature : elle identifie l'expéditeur).
 * La clé privée correspondante est UNIQUEMENT dans le secret GitHub VAPID_PRIVATE_KEY.
 */
export const VAPID_PUBLIC_KEY =
  'BC4H_IGSKFJEtmuEmeG5KqPH1xnRUMb5N-4-ZRXJWQV3tnZkQ_kU6dKc6h3Nzt1tX0I_X1IiOi9_SULz0GDBlec';

/** Nombre maximum d'appareils abonnés (même limite que le relais). */
export const MAX_SUBSCRIPTIONS = 50;

/**
 * Relais d'abonnements (Cloudflare Worker, `relay/`) : l'app y inscrit le téléphone,
 * le workflow notify y lit la liste. Vide = inscription manuelle (secret PUSH_SUBSCRIPTIONS).
 */
export const RELAY_URL = '';

/** Titre de la notification : l'iPhone affiche déjà « Coco » (nom de l'app) au-dessus. */
export const NOTIFY_TITLE = 'Quiz du jour prêt 🪙';

export const NOTIFY_TEXTS: readonly string[] = [
  'Op op op ! 5 questions toutes fraîches.',
  'Coco a fait chauffer 5 questions. Encore tièdes.',
  'Ta pièce du jour brille déjà. Viens la chercher !',
  'Debout la tête ! 5 questions et tu retournes à ta vie.',
  'Coco s’ennuie. Viens jouer, c’est 2 minutes chrono.',
  'Nouvelle pièce sur la route. Elle porte ton nom (presque).',
  'Pas de pression… mais Coco a déjà mis ses chaussures.',
  'Le quiz est servi. Café en option ☕',
  'Une pièce de plus ou un caillou de plus ? À toi de voir.',
  'Coco a révisé toute la nuit. À ton tour !',
];

/** Texte du jour : déterministe (pas deux jours d'affilée le même). */
export function notificationText(date: string): string {
  const day = Math.floor(
    Date.UTC(+date.slice(0, 4), +date.slice(5, 7) - 1, +date.slice(8, 10)) / 86_400_000,
  );
  return NOTIFY_TEXTS[day % NOTIFY_TEXTS.length]!;
}

/** Est-ce l'heure d'envoyer (9h à Paris, quelle que soit la minute) ? */
export function isNotifyHour(now: Date): boolean {
  return parisParts(now).hour === NOTIFY_HOUR;
}

/** Clé VAPID publique (base64url) → octets attendus par `pushManager.subscribe`. */
export function base64UrlToBytes(base64url: string): Uint8Array<ArrayBuffer> {
  const base64 = base64url.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}
