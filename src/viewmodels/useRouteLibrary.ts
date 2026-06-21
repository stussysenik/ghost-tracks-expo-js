import { useEffect, useState } from 'react';
import { useMutation, useQuery } from 'convex/react';
import { api } from '@convex/_generated/api';
import type { GhostRoute, SavedRoute } from '@/models';
import { getDeviceId } from '@/services/deviceId';
import { toSaveArgs, toSavedRoute, type SavedRouteDoc } from '@/services/mappers';

/** List, save, and delete saved routes keyed by the anonymous device id. */
export function useRouteLibrary() {
  const [deviceId, setDeviceId] = useState<string | null>(null);
  useEffect(() => {
    getDeviceId().then(setDeviceId);
  }, []);

  const docs = useQuery(api.routes.listSaved, deviceId ? { deviceId } : 'skip');
  const saveMutation = useMutation(api.routes.save);
  const removeMutation = useMutation(api.routes.remove);

  const routes: SavedRoute[] = docs ? (docs as SavedRouteDoc[]).map(toSavedRoute) : [];

  async function save(route: GhostRoute) {
    if (!deviceId) return;
    await saveMutation(toSaveArgs(route, deviceId));
  }

  async function remove(id: string) {
    if (!deviceId) return;
    await removeMutation({ id: id as any, deviceId });
  }

  return { deviceId, routes, isLoading: docs === undefined && deviceId !== null, save, remove };
}
