import { useCallback, useEffect, useState } from 'react';
import { billingStatus, checkoutCredits, consumeCredit } from '@/services/api';
import { getLicenseKey } from '@/services/licenseKey';

/**
 * The billing seam for the UI.
 *
 * Owns the license key, the remaining-credit balance, and the two billing
 * intents (consume one credit, open checkout). All server truth flows from
 * the backend; this hook is a view over it. Demo mode (no backend) seeds a
 * balance so the export loop runs with zero secrets.
 */
export function useCredits() {
  const [licenseKey, setLicenseKey] = useState<string | null>(null);
  const [remaining, setRemaining] = useState<number>(0);
  const [licensed, setLicensed] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState(true);

  const refresh = useCallback(async (key: string) => {
    const status = await billingStatus(key);
    setRemaining(status.remaining);
    setLicensed(status.licensed);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    (async () => {
      const key = await getLicenseKey();
      setLicenseKey(key);
      await refresh(key);
    })();
  }, [refresh]);

  /** Consume one credit (called before a GPX export). True === export allowed. */
  const consume = useCallback(async (): Promise<boolean> => {
    if (!licenseKey) return false;
    const res = await consumeCredit(licenseKey);
    setRemaining(res.remaining);
    setLicensed(res.licensed);
    return res.licensed;
  }, [licenseKey]);

  /** Open Stripe Checkout for more credits. Returns the URL (demo => empty). */
  const buyCredits = useCallback(
    async (credits = 5): Promise<string> => {
      if (!licenseKey) return '';
      const res = await checkoutCredits(licenseKey, credits);
      return res.session_url;
    },
    [licenseKey],
  );

  return { licenseKey, remaining, licensed, isLoading, consume, buyCredits, refresh };
}
