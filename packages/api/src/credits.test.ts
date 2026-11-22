import { describe, expect, it } from 'vitest';
import { createLedger } from './credits';

describe('credit ledger', () => {
  it('grants once and reports licensed', () => {
    const ledger = createLedger(3);
    expect(ledger.claim('k')).toEqual({ licensed: true, remaining: 3 });
    expect(ledger.claim('k')).toEqual({ licensed: true, remaining: 3 });
  });

  it('consumes atomically one at a time', () => {
    const ledger = createLedger(2);
    ledger.claim('k');
    expect(ledger.consume('k').remaining).toBe(1);
    expect(ledger.consume('k').remaining).toBe(0);
  });

  it('never lets the balance go negative', () => {
    const ledger = createLedger(1);
    ledger.claim('k');
    ledger.consume('k');
    expect(ledger.consume('k')).toEqual({ licensed: true, remaining: 0 });
  });

  it('rejects an unlicensed key', () => {
    expect(createLedger().consume('unknown')).toEqual({ licensed: false, remaining: 0 });
  });
});
