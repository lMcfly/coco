import { describe, expect, it } from 'vitest';
import { parseSubscriptions } from '../scripts/lib/subscriptions';

const sub = (n: number) => ({
  endpoint: `https://push.example.com/${n}`,
  expirationTime: null,
  keys: { p256dh: 'BPk', auth: 'xyz' },
});

describe('parseSubscriptions', () => {
  it('vide ou absent = aucun appareil', () => {
    expect(parseSubscriptions(undefined)).toEqual([]);
    expect(parseSubscriptions('  ')).toEqual([]);
  });
  it('accepte un tableau ou un abonnement seul', () => {
    expect(parseSubscriptions(JSON.stringify([sub(1), sub(2)]))).toHaveLength(2);
    expect(parseSubscriptions(JSON.stringify(sub(1)))).toHaveLength(1);
  });
  it('refuse plus de 2 appareils', () => {
    expect(() => parseSubscriptions(JSON.stringify([sub(1), sub(2), sub(3)]))).toThrow(
      /2 appareils/,
    );
  });
  it('refuse un JSON illisible sans en citer le contenu', () => {
    expect(() => parseSubscriptions('{secret')).toThrow('PUSH_SUBSCRIPTIONS : JSON illisible');
  });
  it('refuse un abonnement mal formé ou non https', () => {
    expect(() => parseSubscriptions(JSON.stringify([{ endpoint: 'x' }]))).toThrow(/n°1 invalide/);
    const http = { ...sub(1), endpoint: 'http://push.example.com/1' };
    expect(() => parseSubscriptions(JSON.stringify([sub(1), http]))).toThrow(/n°2 invalide/);
  });
});
