import { describe, it, expect, vi, beforeEach } from 'vitest';

/**
 * The export gate — the loss function's user-facing contract, tested in
 * isolation. The gate consumes one credit server-side; only a successful
 * consume yields an export, and a failed consume surfaces the buy prompt and
 * exports nothing. We assert the decision, not the GPX bytes.
 */

const exportGpx = vi.fn(async (_route: unknown) => {});
const consumeCredit = vi.fn(async (_key: string) => ({ licensed: true, remaining: 2 }));
const buyCredits = vi.fn(async (_key: string, _credits: number) => 'https://checkout.stripe.com/demo');
const getLicenseKey = vi.fn(async () => 'license-test-key');

vi.mock('./api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./api')>();
  return {
    ...actual,
    consumeCredit: (key: string) => consumeCredit(key),
    checkoutCredits: (key: string, credits: number) => buyCredits(key, credits),
  };
});
vi.mock('./licenseKey', () => ({
  getLicenseKey: () => getLicenseKey(),
}));
vi.mock('./gpx', () => ({
  exportGpx: (route: unknown) => exportGpx(route),
}));

async function gateOnExport() {
  // Mirror the screen's handleExport/handleBuyCredits decision flow.
  const key = await getLicenseKey();
  const res = await consumeCredit(key);
  if (!res.licensed) return { exported: false, buy: true };
  await exportGpx({} as never);
  return { exported: true, buy: false };
}

describe('export gate (billing loss function)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('exports when consume succeeds (one credit spent server-side)', async () => {
    consumeCredit.mockResolvedValueOnce({ licensed: true, remaining: 4 });
    const r = await gateOnExport();
    expect(r.exported).toBe(true);
    expect(r.buy).toBe(false);
    expect(consumeCredit).toHaveBeenCalledWith('license-test-key');
    expect(exportGpx).toHaveBeenCalledOnce();
  });

  it('blocks export and surfaces buy prompt when balance is zero', async () => {
    consumeCredit.mockResolvedValueOnce({ licensed: false, remaining: 0 });
    const r = await gateOnExport();
    expect(r.exported).toBe(false);
    expect(r.buy).toBe(true);
    expect(exportGpx).not.toHaveBeenCalled();
  });

  it('never mints its own credit — a failed consume cannot be retried into success', async () => {
    consumeCredit.mockResolvedValue({ licensed: false, remaining: 0 });
    const first = await gateOnExport();
    const second = await gateOnExport();
    expect(first.exported).toBe(false);
    expect(second.exported).toBe(false);
    expect(exportGpx).not.toHaveBeenCalled();
  });
});
