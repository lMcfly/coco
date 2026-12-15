import { describe, expect, it } from 'vitest';
import { APP_NAME } from '../src/lib/core/app';

describe('app', () => {
  it("expose le nom de l'application", () => {
    expect(APP_NAME).toBe('Coco');
  });
});
