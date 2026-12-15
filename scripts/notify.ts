/**
 * Notification du matin (workflow notify). N'envoie que s'il est 9h à Paris (ou --force)
 * et si les questions du jour existent. Destinataires : téléphones inscrits sur le relais
 * (jeton OIDC GitHub) + secret PUSH_SUBSCRIPTIONS (facultatif). Secret : VAPID_PRIVATE_KEY.
 * Aucun secret n'est jamais affiché.
 */
import { existsSync } from 'node:fs';
import { sendNotification, setVapidDetails } from 'web-push';
import { todayKey } from '../src/lib/core/dates';
import {
  isNotifyHour,
  notificationText,
  NOTIFY_TITLE,
  RELAY_URL,
  VAPID_PUBLIC_KEY,
} from '../src/lib/core/push';
import { questionsFile } from './lib/files';
import { parseSubscriptions, type Subscription } from './lib/subscriptions';
import {
  fetchRelaySubscriptions,
  githubOidcToken,
  mergeSubscriptions,
  removeFromRelay,
} from './lib/relay';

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

async function relaySubscriptions(): Promise<Subscription[]> {
  if (!RELAY_URL) return [];
  const token = await githubOidcToken(process.env);
  if (!token) return [];
  return fetchRelaySubscriptions(RELAY_URL, token);
}

const subscriptions = mergeSubscriptions(
  await relaySubscriptions(),
  parseSubscriptions(process.env.PUSH_SUBSCRIPTIONS),
);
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
const expired: string[] = [];
results.forEach((r, i) => {
  if (r.status === 'fulfilled') sent += 1;
  else {
    const code = (r.reason as { statusCode?: number }).statusCode;
    const gone = code === 404 || code === 410;
    if (gone) expired.push(subscriptions[i]!.endpoint);
    const hint = gone ? ' (abonnement expiré : retiré du relais)' : '';
    console.error(`Appareil n°${i + 1} : échec ${code ?? ''}${hint}`);
  }
});
if (RELAY_URL) await Promise.allSettled(expired.map((e) => removeFromRelay(RELAY_URL, e)));
console.log(`${sent}/${subscriptions.length} notification(s) envoyée(s).`);
if (sent === 0) process.exit(1);
