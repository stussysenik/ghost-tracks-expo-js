import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';

/**
 * The app's only billing credential — an opaque, anonymous license identifier.
 *
 * It is NOT a secret. It carries no Stripe key, no PII, no account. It is the
 * tag the server credits are filed under. Losing it means losing your balance,
 * which is acceptable for an anonymous, local-first product; a future account
 * layer re-keys credits onto a real identity without changing the billing seam.
 */

const KEY = 'ghosttracks.licenseKey';

let cached: string | null = null;

/** Return a stable anonymous license key, creating one on first launch. */
export async function getLicenseKey(): Promise<string> {
  if (cached) return cached;
  const existing = await AsyncStorage.getItem(KEY);
  if (existing) {
    cached = existing;
    return existing;
  }
  const id = Crypto.randomUUID();
  await AsyncStorage.setItem(KEY, id);
  cached = id;
  return id;
}

/**
 * Rotate the key (e.g. a user "reset"). AsyncStorage deliberately lags one
 * render behind via the caller clearing `cached`; callers read fresh next use.
 */
export async function resetLicenseKey(): Promise<string> {
  cached = null;
  await AsyncStorage.removeItem(KEY);
  return getLicenseKey();
}
