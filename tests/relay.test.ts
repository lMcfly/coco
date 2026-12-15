import { describe, expect, it } from 'vitest';
import worker, {
  handle,
  isPushEndpoint,
  keyOf,
  MAX_STORED,
  toSubscription,
} from '../relay/worker.js';
import { claimsAllowed, fetchGithubJwks, verifyGithubToken } from '../relay/oidc.js';

const APPLE = 'https://web.push.apple.com/abc';
const SUB = { endpoint: APPLE, expirationTime: null, keys: { p256dh: 'p', auth: 'a' } };
const NOW = 1_800_000_000_000;

function memoryKv() {
  const data = new Map<string, string>();
  return {
    data,
    get: async (k: string) => data.get(k) ?? null,
    put: async (k: string, v: string) => void data.set(k, v),
    delete: async (k: string) => void data.delete(k),
    list: async ({ prefix }: { prefix: string }) => ({
      keys: [...data.keys()].filter((k) => k.startsWith(prefix)).map((name) => ({ name })),
    }),
  };
}

const b64url = (bytes: Uint8Array | string) =>
  Buffer.from(bytes).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

const pair = await crypto.subtle.generateKey(
  {
    name: 'RSASSA-PKCS1-v1_5',
    modulusLength: 2048,
    publicExponent: new Uint8Array([1, 0, 1]),
    hash: 'SHA-256',
  },
  true,
  ['sign', 'verify'],
);
const publicJwk = { ...(await crypto.subtle.exportKey('jwk', pair.publicKey)), kid: 'k1' };
const getJwks = async () => [publicJwk as { kid: string; kty: string; n: string; e: string }];

const goodClaims = {
  iss: 'https://token.actions.githubusercontent.com',
  aud: 'coco-relay',
  repository: 'lMcfly/coco',
  job_workflow_ref: 'lMcfly/coco/.github/workflows/notify.yml@refs/heads/main',
  exp: NOW / 1000 + 300,
};

async function jwt(claims: object, header: object = { alg: 'RS256', kid: 'k1' }) {
  const body = `${b64url(JSON.stringify(header))}.${b64url(JSON.stringify(claims))}`;
  const sig = await crypto.subtle.sign(
    'RSASSA-PKCS1-v1_5',
    pair.privateKey,
    new TextEncoder().encode(body),
  );
  return `${body}.${b64url(new Uint8Array(sig))}`;
}

const deps = { getJwks, now: () => NOW };
const ORIGIN = 'https://lmcfly.github.io';
function req(method: string, body?: unknown, headers: Record<string, string> = {}) {
  return new Request('https://relay.test/subscriptions', {
    method,
    headers: { Origin: ORIGIN, ...headers },
    ...(body === undefined ? {} : { body: typeof body === 'string' ? body : JSON.stringify(body) }),
  });
}

describe('validation', () => {
  it('accepte les services de notification connus seulement', () => {
    expect(isPushEndpoint(APPLE)).toBe(true);
    expect(isPushEndpoint('https://fcm.googleapis.com/x')).toBe(true);
    expect(isPushEndpoint('http://web.push.apple.com/x')).toBe(false);
    expect(isPushEndpoint('https://evil.example/x')).toBe(false);
    expect(isPushEndpoint('pas une url')).toBe(false);
    expect(isPushEndpoint(42)).toBe(false);
  });
  it('nettoie un abonnement', () => {
    expect(toSubscription({ ...SUB, extra: 1, expirationTime: 5 })).toEqual({
      ...SUB,
      expirationTime: 5,
    });
    expect(toSubscription(SUB)).toEqual(SUB);
    expect(toSubscription(null)).toBeNull();
    expect(toSubscription({ endpoint: APPLE })).toBeNull();
    expect(toSubscription({ endpoint: APPLE, keys: { p256dh: 'p' } })).toBeNull();
  });
  it('clé stable par adresse', async () => {
    expect(await keyOf(APPLE)).toBe(await keyOf(APPLE));
    expect(await keyOf(APPLE)).toMatch(/^sub:[0-9a-f]{64}$/);
  });
});

describe('relais', () => {
  it('inscrit, liste (jeton GitHub) puis désinscrit', async () => {
    const env = { SUBS: memoryKv() };
    const post = await handle(req('POST', SUB), env, deps);
    expect(post.status).toBe(204);
    expect(post.headers.get('Access-Control-Allow-Origin')).toBe(ORIGIN);
    expect((await handle(req('POST', SUB), env, deps)).status).toBe(204);
    expect(env.SUBS.data.size).toBe(1);
    const token = await jwt(goodClaims);
    const list = await handle(
      req('GET', undefined, { Authorization: `Bearer ${token}` }),
      env,
      deps,
    );
    expect(await list.json()).toEqual([SUB]);
    expect((await handle(req('DELETE', { endpoint: APPLE }), env, deps)).status).toBe(204);
    expect(env.SUBS.data.size).toBe(0);
  });
  it('refuse la liste sans jeton valide', async () => {
    const env = { SUBS: memoryKv() };
    expect((await handle(req('GET'), env, deps)).status).toBe(401);
  });
  it('ignore une valeur disparue entre la liste et la lecture', async () => {
    const kv = memoryKv();
    const env = { SUBS: { ...kv, get: async () => null, list: kv.list } };
    kv.data.set('sub:x', '{}');
    const token = await jwt(goodClaims);
    const res = await handle(
      req('GET', undefined, { Authorization: `Bearer ${token}` }),
      env,
      deps,
    );
    expect(await res.json()).toEqual([]);
  });
  it('rejette les requêtes invalides', async () => {
    const env = { SUBS: memoryKv() };
    expect((await handle(req('POST', 'pas du json'), env, deps)).status).toBe(400);
    expect((await handle(req('POST', 'x'.repeat(5000)), env, deps)).status).toBe(400);
    expect(
      (await handle(req('POST', { endpoint: 'https://evil.example' }), env, deps)).status,
    ).toBe(400);
    expect((await handle(req('DELETE', {}), env, deps)).status).toBe(400);
    expect((await handle(req('PUT', SUB), env, deps)).status).toBe(405);
    const other = new Request('https://relay.test/autre', {
      headers: { Origin: 'https://evil.example' },
    });
    const res = await handle(other, env, deps);
    expect(res.status).toBe(404);
    expect(res.headers.get('Access-Control-Allow-Origin')).toBeNull();
    const bare = await handle(
      new Request('https://relay.test/subscriptions', { method: 'OPTIONS' }),
      env,
      deps,
    );
    expect(bare.status).toBe(204);
  });
  it('limite le nombre d’appareils', async () => {
    const env = { SUBS: memoryKv() };
    for (let i = 0; i < MAX_STORED; i += 1) env.SUBS.data.set(`sub:${i}`, '{}');
    expect((await handle(req('POST', SUB), env, deps)).status).toBe(507);
  });
  it('point d’entrée Cloudflare', async () => {
    const env = { SUBS: memoryKv() };
    expect((await worker.fetch(req('OPTIONS'), env)).status).toBe(204);
  });
});

describe('jeton OIDC GitHub', () => {
  const now = NOW / 1000;
  it('accepte le workflow notify du dépôt', async () => {
    expect(await verifyGithubToken(await jwt(goodClaims), getJwks, now)).toBe(true);
  });
  it('refuse le reste', async () => {
    expect(claimsAllowed({ ...goodClaims, repository: 'autre/coco' }, now)).toBe(false);
    expect(
      claimsAllowed(
        { ...goodClaims, job_workflow_ref: 'lMcfly/coco/.github/workflows/x.yml@main' },
        now,
      ),
    ).toBe(false);
    expect(claimsAllowed({ ...goodClaims, job_workflow_ref: 1 }, now)).toBe(false);
    expect(claimsAllowed({ ...goodClaims, exp: now - 1 }, now)).toBe(false);
    expect(claimsAllowed({ ...goodClaims, exp: 'x' }, now)).toBe(false);
    expect(claimsAllowed({ ...goodClaims, aud: 'x' }, now)).toBe(false);
    expect(claimsAllowed({ ...goodClaims, iss: 'x' }, now)).toBe(false);
    expect(await verifyGithubToken('a.b', getJwks, now)).toBe(false);
    expect(await verifyGithubToken('%%.%%.%%', getJwks, now)).toBe(false);
    expect(
      await verifyGithubToken(await jwt(goodClaims, { alg: 'none', kid: 'k1' }), getJwks, now),
    ).toBe(false);
    expect(
      await verifyGithubToken(await jwt(goodClaims, { alg: 'RS256', kid: 'k2' }), getJwks, now),
    ).toBe(false);
    const forged = (await jwt(goodClaims)).replace(/\.[^.]+$/, '.' + b64url('faux'));
    expect(await verifyGithubToken(forged, getJwks, now)).toBe(false);
    const other = await jwt({ ...goodClaims, repository: 'x/y' });
    expect(await verifyGithubToken(other, getJwks, now)).toBe(false);
  });
  it('récupère les clés publiques GitHub', async () => {
    const real = globalThis.fetch;
    globalThis.fetch = async () => Response.json({ keys: [publicJwk] });
    expect(await fetchGithubJwks()).toEqual([publicJwk]);
    globalThis.fetch = async () => new Response(null, { status: 500 });
    await expect(fetchGithubJwks()).rejects.toThrow('jwks');
    globalThis.fetch = real;
  });
});
