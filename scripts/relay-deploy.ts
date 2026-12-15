/**
 * Installe ou met à jour le relais d'abonnements sur Cloudflare Workers (offre gratuite).
 * Usage : CLOUDFLARE_API_TOKEN=… npx tsx scripts/relay-deploy.ts
 * Crée au besoin le stockage KV et le sous-domaine workers.dev, puis affiche l'URL.
 * Le jeton n'est jamais affiché.
 */
import { randomBytes } from 'node:crypto';
import { readFileSync } from 'node:fs';

const API = 'https://api.cloudflare.com/client/v4';
const SCRIPT = 'coco-relay';
const KV_TITLE = 'coco-subscriptions';
const token = process.env.CLOUDFLARE_API_TOKEN;
if (!token) throw new Error('CLOUDFLARE_API_TOKEN manquant');

interface CfResponse<T> {
  success: boolean;
  result: T;
  errors: { code: number; message: string }[];
}

async function cf<T>(path: string, init: RequestInit = {}): Promise<CfResponse<T>> {
  const res = await fetch(`${API}${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${token}`, ...init.headers },
  });
  return (await res.json()) as CfResponse<T>;
}

function must<T>(r: CfResponse<T>, step: string): T {
  if (!r.success) throw new Error(`${step} : ${r.errors.map((e) => e.message).join(', ')}`);
  return r.result;
}

const json = (body: unknown): RequestInit => ({
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
});

const accounts = must(await cf<{ id: string }[]>('/accounts'), 'Compte');
const account = accounts[0]?.id;
if (!account) throw new Error('Aucun compte Cloudflare accessible avec ce jeton');
const base = `/accounts/${account}`;

const namespaces = must(
  await cf<{ id: string; title: string }[]>(`${base}/storage/kv/namespaces?per_page=100`),
  'Liste KV',
);
const namespace =
  namespaces.find((n) => n.title === KV_TITLE)?.id ??
  must(
    await cf<{ id: string }>(`${base}/storage/kv/namespaces`, {
      method: 'POST',
      ...json({ title: KV_TITLE }),
    }),
    'Création KV',
  ).id;

const current = await cf<{ subdomain: string }>(`${base}/workers/subdomain`);
const subdomain =
  current.success && current.result.subdomain
    ? current.result.subdomain
    : must(
        await cf<{ subdomain: string }>(`${base}/workers/subdomain`, {
          method: 'PUT',
          ...json({ subdomain: `coco-${randomBytes(3).toString('hex')}` }),
        }),
        'Sous-domaine',
      ).subdomain;

const form = new FormData();
form.append(
  'metadata',
  JSON.stringify({
    main_module: 'worker.js',
    compatibility_date: '2026-12-01',
    bindings: [{ type: 'kv_namespace', name: 'SUBS', namespace_id: namespace }],
  }),
);
for (const file of ['worker.js', 'oidc.js']) {
  const code = readFileSync(new URL(`../relay/${file}`, import.meta.url));
  form.append(file, new Blob([code], { type: 'application/javascript+module' }), file);
}
must(await cf(`${base}/workers/scripts/${SCRIPT}`, { method: 'PUT', body: form }), 'Envoi');
must(
  await cf(`${base}/workers/scripts/${SCRIPT}/subdomain`, {
    method: 'POST',
    ...json({ enabled: true }),
  }),
  'Activation',
);
console.log(`Relais en ligne : https://${SCRIPT}.${subdomain}.workers.dev`);
