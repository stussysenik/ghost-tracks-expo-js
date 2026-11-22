import type { BillingStatus } from '@ghost/contracts';

export interface Ledger {
  claim(key: string): BillingStatus;
  status(key: string): BillingStatus;
  consume(key: string): BillingStatus;
}

/** Atomic in-memory ledger: a consume can never drive the balance below zero. */
export function createLedger(grant = 3): Ledger {
  const balances = new Map<string, number>();
  const read = (key: string): BillingStatus => ({
    licensed: balances.has(key),
    remaining: balances.get(key) ?? 0,
  });
  return {
    claim(key) {
      if (!balances.has(key)) balances.set(key, grant);
      return read(key);
    },
    status: read,
    consume(key) {
      const current = balances.get(key) ?? 0;
      if (current <= 0) return { licensed: balances.has(key), remaining: 0 };
      balances.set(key, current - 1);
      return read(key);
    },
  };
}
