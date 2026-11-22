import { useCallback, useEffect, useReducer, useRef } from 'react';
import * as Location from 'expo-location';
import type { LngLat } from '@ghost/core/models/geo';
import { computeRunStats, type RunFix } from '@ghost/core/lib/run/stats';
import { initialRunState, runReducer, type RunState } from './runMachine';

/**
 * The active-run shell — the only place GPS is read during a run.
 *
 * Subscribes to expo-location updates while running, translates each fix into
 * a timestamped RunFix, and feeds it to the pure reducer. The derived readback
 * (distance, pace, elapsed) is computed from the breadcrumb via computeRunStats.
 * Pausing drops incoming fixes (the reducer ignores them); stopping tears down
 * the subscription. All the measured truth lives in lib/run/stats — this hook
 * just moves bytes from the device into the machine.
 */
export function useRunTracking() {
  const [state, dispatch] = useReducer(runReducer, initialRunState);
  const subRef = useRef<Location.LocationSubscription | null>(null);

  const stopListening = useCallback(() => {
    if (subRef.current) {
      subRef.current.remove();
      subRef.current = null;
    }
  }, []);

  const start = useCallback(async () => {
    dispatch({ type: 'START' });
    stopListening();
    try {
      subRef.current = await Location.watchPositionAsync(
        { accuracy: Location.Accuracy.High, timeInterval: 1000, distanceInterval: 1 },
        (loc) => {
          const position: LngLat = [loc.coords.longitude, loc.coords.latitude];
          const fix: RunFix = { position, timestamp: loc.timestamp };
          dispatch({ type: 'FIX', position: fix.position, timestamp: fix.timestamp });
        },
      );
    } catch {
      // If the subscription fails, leave the run in 'running' with no fixes;
      // the screen shows 0s. Permission is requested by useLocation on mount.
    }
  }, [stopListening]);

  const pause = useCallback(() => dispatch({ type: 'PAUSE' }), []);
  const resume = useCallback(() => dispatch({ type: 'RESUME' }), []);
  const stop = useCallback(() => {
    dispatch({ type: 'STOP' });
    stopListening();
  }, [stopListening]);
  const reset = useCallback(() => dispatch({ type: 'RESET' }), []);

  // Tear down the subscription on unmount.
  useEffect(() => stopListening, [stopListening]);

  const stats = computeRunStats(state.fixes);

  return { state, stats, start, pause, resume, stop, reset };
}

export type { RunState };
