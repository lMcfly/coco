/**
 * Lecture du relais d'abonnements (Cloudflare) depuis le workflow notify.
 * Authentification par jeton OIDC GitHub : aucun secret à stocker.
 */
import { subscriptionSchema, type Subscription } from './subscriptions';

type Fetch = typeof fetch;
export const RELAY_AUDIENCE = 'coco-relay';

/** Jeton OIDC du job (nécessite `permissions: id-token: write`), ou null hors GitHub. */
export async function githubOidcToken(
  env: NodeJS.ProcessEnv,
  doFetch: Fetch = fetch,
): Promise<string | null> {
  const url = env.ACTIONS_ID_TOKEN_REQUEST_URL;
  const token = env.ACTIONS_ID_TOKEN_REQUEST_TOKEN;
  if (!url || !token) return null;
  const res = await doFetch(`${url}&audience=${RELAY_AUDIENCE}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error(`Jeton GitHub refusé (${res.status})`);
  return ((await res.json()) as { value: string }).value;
}

/** Abonnements inscrits via l'app (les entrées invalides sont ignorées). */
export async function fetchRelaySubscriptions(
  relayUrl: string,
  oidcToken: string,
  doFetch: Fetch = fetch,
): Promise<Subscription[]> {
  const res = await doFetch(`${relayUrl}/subscriptions`, {
    headers: { Authorization: `Bearer ${oidcToken}` },
  });
  if (!res.ok) throw new Error(`Relais injoignable (${res.status})`);
  const data = (await res.json()) as unknown[];
  return data.flatMap((item) => {
    const parsed = subscriptionSchema.safeParse(item);
    return parsed.success ? [parsed.data] : [];
  });
}

/** Retire un abonnement expiré du relais. */
export async function removeFromRelay(
  relayUrl: string,
  endpoint: string,
  doFetch: Fetch = fetch,
): Promise<void> {
  await doFetch(`${relayUrl}/subscriptions`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ endpoint }),
  });
}

/** Fusionne deux listes sans doublon (même adresse = même téléphone). */
export function mergeSubscriptions(a: Subscription[], b: Subscription[]): Subscription[] {
  const seen = new Set<string>();
  return [...a, ...b].filter((s) => !seen.has(s.endpoint) && seen.add(s.endpoint));
}
