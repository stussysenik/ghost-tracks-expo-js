/**
 * Local-first route library, keyed by anonymous device id.
 *
 * Backed by AsyncStorage so the app is usable offline from day one and needs
 * no account. The shape is intentionally server-sync-ready: a future sync
 * layer can merge these docs by deviceId without touching the viewmodel.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';
import type { SavedRoute } from '@ghost/core/models';

const LIB_KEY = 'ghosttracks.library.v1';

async function readAll(): Promise<SavedRoute[]> {
  const raw = await AsyncStorage.getItem(LIB_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as SavedRoute[];
  } catch {
    return [];
  }
}

async function writeAll(routes: SavedRoute[]): Promise<void> {
  await AsyncStorage.setItem(LIB_KEY, JSON.stringify(routes));
}

export async function listRoutes(deviceId: string): Promise<SavedRoute[]> {
  const all = await readAll();
  return all
    .filter((r) => r.deviceId === deviceId)
    .sort((a, b) => b.createdAt - a.createdAt);
}

export async function saveRoute(
  route: Omit<SavedRoute, 'id' | 'createdAt'>,
): Promise<SavedRoute> {
  const all = await readAll();
  const saved: SavedRoute = {
    ...route,
    id: Crypto.randomUUID(),
    createdAt: all.length,
  };
  await writeAll([saved, ...all]);
  return saved;
}

export async function removeRoute(deviceId: string, id: string): Promise<void> {
  const all = await readAll();
  await writeAll(all.filter((r) => !(r.deviceId === deviceId && r.id === id)));
}

export async function clearRoutes(deviceId: string): Promise<void> {
  const all = await readAll();
  await writeAll(all.filter((r) => r.deviceId !== deviceId));
}
