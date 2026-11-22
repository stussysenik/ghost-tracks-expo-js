import { useCallback, useEffect, useReducer } from 'react';
import * as Location from 'expo-location';
import type { LngLat } from '@ghost/core/models/geo';
import {
  initialLocationState,
  locationReducer,
  type LocationState,
} from './locationMachine';

/**
 * Drives location onboarding: requests foreground permission and, if granted,
 * resolves the user's position so the map can center on them instead of a
 * hardcoded city. The pure decision lives in locationReducer; this hook is the
 * impure shell that talks to expo-location and translates results into events.
 *
 * `center` is the position to use as the map center — null until granted, so
 * the caller falls back to its default (and re-centers once we know better).
 */
export function useLocation() {
  const [state, dispatch] = useReducer(locationReducer, initialLocationState);

  const request = useCallback(async () => {
    dispatch({ type: 'REQUEST' });
    try {
      const servicesOn = await Location.hasServicesEnabledAsync();
      if (!servicesOn) {
        dispatch({ type: 'UNAVAILABLE' });
        return;
      }
      const perm = await Location.requestForegroundPermissionsAsync();
      if (!perm.granted) {
        dispatch({ type: 'DENY' });
        return;
      }
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const center: LngLat = [pos.coords.longitude, pos.coords.latitude];
      dispatch({ type: 'GRANT', position: center });
    } catch {
      dispatch({ type: 'UNAVAILABLE' });
    }
  }, []);

  // Kick off the ask on mount. The map renders on its fallback center until we
  // resolve — no blank screen, no blocked first paint.
  useEffect(() => {
    void request();
  }, [request]);

  return { state, request };
}

export type { LocationState };
