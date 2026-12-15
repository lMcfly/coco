// @ts-check
/**
 * Vérification d'un jeton OIDC GitHub Actions (RS256) : seul le workflow `notify.yml`
 * du dépôt Coco peut lire la liste des abonnements. Aucun secret partagé.
 */

export const OIDC_ISSUER = 'https://token.actions.githubusercontent.com';
export const OIDC_JWKS_URL = `${OIDC_ISSUER}/.well-known/jwks`;
export const OIDC_AUDIENCE = 'coco-relay';
export const NOTIFY_WORKFLOW = 'lMcfly/coco/.github/workflows/notify.yml@';

/** @param {string} part */
function base64UrlDecode(part) {
  const b64 = part.replace(/-/g, '+').replace(/_/g, '/');
  return Uint8Array.from(atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4)), (c) =>
    c.charCodeAt(0),
  );
}

/** @param {string} part @returns {Record<string, unknown>} */
function decodeJson(part) {
  return JSON.parse(new TextDecoder().decode(base64UrlDecode(part)));
}

/**
 * @typedef {{ kid?: string, kty: string, n?: string, e?: string }} Jwk
 * @typedef {() => Promise<Jwk[]>} JwksFetcher
 */

/** @type {JwksFetcher} */
export async function fetchGithubJwks() {
  const res = await fetch(OIDC_JWKS_URL);
  if (!res.ok) throw new Error('jwks');
  return /** @type {{ keys: Jwk[] }} */ (await res.json()).keys;
}

/** @param {Record<string, unknown>} claims @param {number} nowSeconds */
export function claimsAllowed(claims, nowSeconds) {
  return (
    claims.iss === OIDC_ISSUER &&
    claims.aud === OIDC_AUDIENCE &&
    claims.repository === 'lMcfly/coco' &&
    typeof claims.job_workflow_ref === 'string' &&
    claims.job_workflow_ref.startsWith(NOTIFY_WORKFLOW) &&
    typeof claims.exp === 'number' &&
    claims.exp > nowSeconds
  );
}

/**
 * Vrai si `token` est un jeton GitHub valide pour le workflow notify.
 * @param {string} token @param {JwksFetcher} getJwks @param {number} nowSeconds
 */
export async function verifyGithubToken(token, getJwks, nowSeconds) {
  try {
    const [h, p, s] = token.split('.');
    if (!h || !p || !s) return false;
    const header = decodeJson(h);
    if (header.alg !== 'RS256') return false;
    const jwk = (await getJwks()).find((k) => k.kid === header.kid);
    if (!jwk) return false;
    const key = await crypto.subtle.importKey(
      'jwk',
      { kty: jwk.kty, n: jwk.n, e: jwk.e },
      { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
      false,
      ['verify'],
    );
    const data = new TextEncoder().encode(`${h}.${p}`);
    const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, base64UrlDecode(s), data);
    return ok && claimsAllowed(decodeJson(p), nowSeconds);
  } catch {
    return false;
  }
}
