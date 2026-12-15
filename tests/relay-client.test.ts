import { describe, expect, it } from 'vitest';
import {
  fetchRelaySubscriptions,
  githubOidcToken,
  mergeSubscriptions,
  removeFromRelay,
} from '../scripts/lib/relay';

const SUB = { endpoint: 'https://web.push.apple.com/a', keys: { p256dh: 'p', auth: 'a' } };
const SUB2 = { ...SUB, endpoint: 'https://web.push.apple.com/b' };

function fakeFetch(response: Response) {
  const calls: { url: string; init: RequestInit | undefined }[] = [];
  const fn = async (url: string | URL | Request, init?: RequestInit) => {
    calls.push({ url: String(url), init });
    return response;
  };
  return { calls, fn: fn as typeof fetch };
}

describe('relais (côté workflow)', () => {
  it('demande un jeton OIDC pour le relais', async () => {
    const f = fakeFetch(Response.json({ value: 'jwt' }));
    const env = {
      ACTIONS_ID_TOKEN_REQUEST_URL: 'https://gh/t?x=1',
      ACTIONS_ID_TOKEN_REQUEST_TOKEN: 'r',
    };
    expect(await githubOidcToken(env, f.fn)).toBe('jwt');
    expect(f.calls[0]?.url).toBe('https://gh/t?x=1&audience=coco-relay');
    expect(await githubOidcToken({}, f.fn)).toBeNull();
    const bad = fakeFetch(new Response(null, { status: 403 }));
    await expect(githubOidcToken(env, bad.fn)).rejects.toThrow('403');
  });
  it('lit les abonnements valides', async () => {
    const f = fakeFetch(Response.json([SUB, { endpoint: 'nope' }]));
    expect(await fetchRelaySubscriptions('https://r', 'jwt', f.fn)).toEqual([SUB]);
    expect(f.calls[0]?.url).toBe('https://r/subscriptions');
    const bad = fakeFetch(new Response(null, { status: 401 }));
    await expect(fetchRelaySubscriptions('https://r', 'jwt', bad.fn)).rejects.toThrow('401');
  });
  it('retire un abonnement expiré', async () => {
    const f = fakeFetch(new Response(null, { status: 204 }));
    await removeFromRelay('https://r', SUB.endpoint, f.fn);
    expect(f.calls[0]?.init?.method).toBe('DELETE');
    expect(f.calls[0]?.init?.body).toBe(JSON.stringify({ endpoint: SUB.endpoint }));
  });
  it('fusionne sans doublon', () => {
    expect(mergeSubscriptions([SUB], [SUB, SUB2])).toEqual([SUB, SUB2]);
  });
});
