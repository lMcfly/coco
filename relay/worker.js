// @ts-check
/**
 * Relais d'abonnements Web Push (Cloudflare Workers, offre gratuite).
 * - POST   /subscriptions : un téléphone s'inscrit (appelé par l'app).
 * - DELETE /subscriptions : un téléphone se désinscrit, ou abonnement expiré.
 * - GET    /subscriptions : liste, réservée au workflow notify (jeton OIDC GitHub).
 * Aucune donnée personnelle : seulement l'adresse technique de notification.
 */
import { fetchGithubJwks, verifyGithubToken } from './oidc.js';

export const MAX_STORED = 50;
export const MAX_BODY = 4096;
export const ALLOWED_ORIGINS = [
  'https://lmcfly.github.io',
  'http://localhost:5173',
  'http://localhost:4173',
];
/** Services de notification connus (Apple, Google, Mozilla, Microsoft). */
const PUSH_HOSTS = [
  /\.push\.apple\.com$/,
  /^fcm\.googleapis\.com$/,
  /\.mozilla\.com$/,
  /\.notify\.windows\.com$/,
];

/**
 * @typedef {{ get(k: string): Promise<string | null>, put(k: string, v: string): Promise<void>,
 *   delete(k: string): Promise<void>, list(o: { prefix: string }): Promise<{ keys: { name: string }[] }> }} Kv
 * @typedef {{ SUBS: Kv }} Env
 * @typedef {{ endpoint: string, expirationTime?: number | null, keys: { p256dh: string, auth: string } }} Sub
 * @typedef {{ getJwks: import('./oidc.js').JwksFetcher, now: () => number }} Deps
 */

/** @param {unknown} v @returns {v is string} */
const isText = (v) => typeof v === 'string' && v.length > 0 && v.length < 1024;

/** @param {unknown} endpoint */
export function isPushEndpoint(endpoint) {
  if (!isText(endpoint)) return false;
  try {
    const url = new URL(endpoint);
    return url.protocol === 'https:' && PUSH_HOSTS.some((re) => re.test(url.hostname));
  } catch {
    return false;
  }
}

/** @param {any} body @returns {Sub | null} */
export function toSubscription(body) {
  if (!body || !isPushEndpoint(body.endpoint)) return null;
  if (!body.keys || !isText(body.keys.p256dh) || !isText(body.keys.auth)) return null;
  const exp = typeof body.expirationTime === 'number' ? body.expirationTime : null;
  return {
    endpoint: body.endpoint,
    expirationTime: exp,
    keys: { p256dh: body.keys.p256dh, auth: body.keys.auth },
  };
}

/** Clé de stockage : empreinte SHA-256 de l'adresse. @param {string} endpoint */
export async function keyOf(endpoint) {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(endpoint));
  return 'sub:' + [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** @param {Request} request */
function corsHeaders(request) {
  const origin = request.headers.get('Origin') ?? '';
  /** @type {Record<string, string>} */
  const headers = { Vary: 'Origin' };
  if (ALLOWED_ORIGINS.includes(origin)) {
    headers['Access-Control-Allow-Origin'] = origin;
    headers['Access-Control-Allow-Methods'] = 'POST, DELETE, OPTIONS';
    headers['Access-Control-Allow-Headers'] = 'Content-Type';
  }
  return headers;
}

/** @param {Request} request @returns {Promise<any>} */
async function readJson(request) {
  const text = await request.text();
  if (text.length > MAX_BODY) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

/** @param {Env} env @param {any} body */
async function subscribe(env, body) {
  const sub = toSubscription(body);
  if (!sub) return 400;
  const key = await keyOf(sub.endpoint);
  const known = await env.SUBS.get(key);
  if (!known && (await env.SUBS.list({ prefix: 'sub:' })).keys.length >= MAX_STORED) return 507;
  await env.SUBS.put(key, JSON.stringify(sub));
  return 204;
}

/** @param {Env} env @param {any} body */
async function unsubscribe(env, body) {
  if (!body || !isText(body.endpoint)) return 400;
  await env.SUBS.delete(await keyOf(body.endpoint));
  return 204;
}

/** @param {Request} request @param {Env} env @param {Deps} deps */
async function listAll(request, env, deps) {
  const token = (request.headers.get('Authorization') ?? '').replace(/^Bearer /, '');
  if (!(await verifyGithubToken(token, deps.getJwks, Math.floor(deps.now() / 1000)))) {
    return new Response(null, { status: 401 });
  }
  const { keys } = await env.SUBS.list({ prefix: 'sub:' });
  const values = await Promise.all(keys.map((k) => env.SUBS.get(k.name)));
  const subs = values.filter((v) => v !== null).map((v) => JSON.parse(v));
  return Response.json(subs);
}

/** @param {Request} request @param {Env} env @param {Deps} deps @returns {Promise<Response>} */
export async function handle(request, env, deps) {
  const url = new URL(request.url);
  const cors = corsHeaders(request);
  if (url.pathname !== '/subscriptions') return new Response(null, { status: 404, headers: cors });
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
  if (request.method === 'GET') return listAll(request, env, deps);
  let status = 405;
  if (request.method === 'POST') status = await subscribe(env, await readJson(request));
  if (request.method === 'DELETE') status = await unsubscribe(env, await readJson(request));
  return new Response(null, { status, headers: cors });
}

export default {
  /** @param {Request} request @param {Env} env */
  fetch(request, env) {
    return handle(request, env, { getJwks: fetchGithubJwks, now: Date.now });
  },
};
