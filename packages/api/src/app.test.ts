import { describe, expect, it } from 'vitest';
import { app } from './app';

describe('Hono app', () => {
  it('reports health without secrets', async () => {
    const res = await app.request('/health');
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
  });

  it('returns a seeded generate response', async () => {
    const res = await app.request('/generate', { method: 'POST' });
    const body = await res.json();
    expect(body.ideas[0].name).toBe('Ghost');
  });

  it('consumes credits atomically over HTTP', async () => {
    const key = 'test-key';
    await app.request('/billing/claim', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ license_key: key }),
    });
    const res = await app.request('/billing/consume', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ license_key: key }),
    });
    expect((await res.json()).remaining).toBe(2);
  });
});
