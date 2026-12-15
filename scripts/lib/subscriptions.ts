import { z } from 'zod';
import { MAX_SUBSCRIPTIONS } from '../../src/lib/core/push';

/** Abonnement Web Push tel que copié depuis l'app (`PushSubscription.toJSON()`). */
export const subscriptionSchema = z.object({
  endpoint: z.url({ protocol: /^https$/ }),
  expirationTime: z.number().nullable().optional(),
  keys: z.object({ p256dh: z.string().min(1), auth: z.string().min(1) }),
});
export type Subscription = z.infer<typeof subscriptionSchema>;

/**
 * Secret `PUSH_SUBSCRIPTIONS` : tableau JSON (ou un seul abonnement), MAX_SUBSCRIPTIONS entrées max.
 * Les messages d'erreur ne citent jamais le contenu (c'est un secret).
 */
export function parseSubscriptions(raw: string | undefined): Subscription[] {
  if (!raw || raw.trim() === '') return [];
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    throw new Error('PUSH_SUBSCRIPTIONS : JSON illisible');
  }
  const list = Array.isArray(data) ? data : [data];
  if (list.length > MAX_SUBSCRIPTIONS) {
    throw new Error(`PUSH_SUBSCRIPTIONS : ${MAX_SUBSCRIPTIONS} appareils maximum`);
  }
  return list.map((item, i) => {
    const parsed = subscriptionSchema.safeParse(item);
    if (!parsed.success) throw new Error(`PUSH_SUBSCRIPTIONS : appareil n°${i + 1} invalide`);
    return parsed.data;
  });
}
