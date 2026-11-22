import { describe, expect, it } from 'vitest';
import { createLocalClient, isRemoteConfigured } from './client';

describe('Turso is opt-in', () => {
  it('is dormant with no credentials', () => {
    expect(isRemoteConfigured({})).toBe(false);
  });

  it('is dormant with only a URL', () => {
    expect(isRemoteConfigured({ TURSO_DATABASE_URL: 'libsql://example' })).toBe(false);
  });

  it('activates only with both credentials', () => {
    expect(
      isRemoteConfigured({
        TURSO_DATABASE_URL: 'libsql://example',
        TURSO_AUTH_TOKEN: 'token',
      }),
    ).toBe(true);
  });

  it('opens an in-memory local client', () => {
    expect(createLocalClient('file::memory:')).toBeDefined();
  });
});
