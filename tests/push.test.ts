import { describe, expect, it } from 'vitest';
import {
  base64UrlToBytes,
  isNotifyHour,
  notificationText,
  NOTIFY_TEXTS,
  NOTIFY_TITLE,
} from '../src/lib/core/push';

describe('notificationText', () => {
  it('propose 10 textes', () => {
    expect(NOTIFY_TEXTS).toHaveLength(10);
    expect(NOTIFY_TITLE).not.toMatch(/coco/i);
  });
  it('est déterministe et change d’un jour à l’autre', () => {
    expect(notificationText('2026-12-15')).toBe(notificationText('2026-12-15'));
    expect(notificationText('2026-12-15')).not.toBe(notificationText('2026-12-16'));
    expect(NOTIFY_TEXTS).toContain(notificationText('2027-03-01'));
  });
});

describe('isNotifyHour', () => {
  it('9h Paris en hiver = 8h UTC', () => {
    expect(isNotifyHour(new Date('2026-12-15T08:02:00Z'))).toBe(true);
    expect(isNotifyHour(new Date('2026-12-15T07:02:00Z'))).toBe(false);
  });
  it('9h Paris en été = 7h UTC', () => {
    expect(isNotifyHour(new Date('2027-07-01T07:02:00Z'))).toBe(true);
    expect(isNotifyHour(new Date('2027-07-01T08:02:00Z'))).toBe(false);
  });
});

describe('base64UrlToBytes', () => {
  it('décode le base64url sans remplissage', () => {
    expect([...base64UrlToBytes('-_8')]).toEqual([0xfb, 0xff]);
    expect([...base64UrlToBytes('AQID')]).toEqual([1, 2, 3]);
  });
});
