import { useCallback, useEffect, useState } from 'react';
import type { GhostRoute, SavedRoute } from '@ghost/core/models';
import { getDeviceId } from '@/services/deviceId';
import {
  listRoutes,
  removeRoute as removeRouteDoc,
  saveRoute as saveRouteDoc,
} from '@/services/routeLibrary';

/** List, save, and delete saved routes keyed by the anonymous device id. */
export function useRouteLibrary() {
  const [deviceId, setDeviceId] = useState<string | null>(null);
  const [routes, setRoutes] = useState<SavedRoute[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const refresh = useCallback(async (id: string) => {
    setRoutes(await listRoutes(id));
    setIsLoading(false);
  }, []);

  useEffect(() => {
    (async () => {
      const id = await getDeviceId();
      setDeviceId(id);
      await refresh(id);
    })();
  }, [refresh]);

  async function save(route: GhostRoute) {
    if (!deviceId) return;
    await saveRouteDoc({
      deviceId,
      name: route.idea.name,
      emoji: route.idea.emoji,
      category: route.idea.category,
      neighborhoodSlug: route.idea.neighborhoodSlug,
      coordinates: route.coordinates,
      bbox: route.bbox,
      distanceMeters: route.distanceMeters,
    });
    await refresh(deviceId);
  }

  async function remove(id: string) {
    if (!deviceId) return;
    await removeRouteDoc(deviceId, id);
    await refresh(deviceId);
  }

  return { deviceId, routes, isLoading, save, remove };
}
