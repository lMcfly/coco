/**
 * Notification du matin (workflow notify). N'envoie que s'il est 9h à Paris (ou --force)
 * et si les questions du jour existent. Secrets : VAPID_PRIVATE_KEY,
 * PUSH_SUBSCRIPTIONS. Aucun secret n'est jamais affiché.
 */
import { existsSync } from 'node:fs';
import { sendNotification, setVapidDetails } from 'web-push';
import { todayKey } from '../src/lib/core/dates';
import {
  isNotifyHour,
  notificationText,
  NOTIFY_TITLE,
  VAPID_PUBLIC_KEY,
} from '../src/lib/core/push';
import { questionsFile } from './lib/files';
import { parseSubscriptions } from './lib/subscriptions';

const REPO_URL = 'https://github.com/lMcfly/coco';

const now = new Date();
const today = todayKey(now);
if (!process.argv.includes('--force') && !isNotifyHour(now)) {
  console.log('Pas 9h à Paris : rien à envoyer.');
  process.exit(0);
}
if (!existsSync(questionsFile(today))) {
  console.log(`Pas de questions pour ${today} : pas de notification.`);
  process.exit(0);
}

const subscriptions = parseSubscriptions(process.env.PUSH_SUBSCRIPTIONS);
const publicKey = VAPID_PUBLIC_KEY;
const privateKey = process.env.VAPID_PRIVATE_KEY;
if (subscriptions.length === 0 || !publicKey || !privateKey) {
  console.log('Notifications non configurées (secrets absents) : rien à envoyer.');
  process.exit(0);
}
setVapidDetails(REPO_URL, publicKey, privateKey);

const payload = JSON.stringify({ title: NOTIFY_TITLE, body: notificationText(today) });
const results = await Promise.allSettled(
  subscriptions.map((s) => sendNotification(s, payload, { TTL: 6 * 60 * 60, urgency: 'normal' })),
);
let sent = 0;
results.forEach((r, i) => {
  if (r.status === 'fulfilled') sent += 1;
  else {
    const code = (r.reason as { statusCode?: number }).statusCode;
    const hint =
      code === 404 || code === 410
        ? ' (abonnement expiré : réactive les notifications dans l’app)'
        : '';
    console.error(`Appareil n°${i + 1} : échec ${code ?? ''}${hint}`);
  }
});
console.log(`${sent}/${subscriptions.length} notification(s) envoyée(s).`);
if (sent === 0) process.exit(1);
