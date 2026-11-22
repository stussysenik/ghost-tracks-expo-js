import type { LngLat } from '@ghost/core/models/geo';

/**
 * The location-onboarding state machine — pure, so it is unit-testable.
 *
 * A brand-new user lands on a hardcoded center (Prague) until we know where
 * they actually are. This machine drives the ask: idle → requesting → granted
 * (we have their position) | denied | unavailable. The impure shell (see
 * useLocation) calls expo-location and feeds events in; the reducer never
 * touches the device.
 */
export type LocationStatus = 'idle' | 'requesting' | 'granted' | 'denied' | 'unavailable';

export interface LocationState {
  status: LocationStatus;
  /** The user's position, once granted — the map centers on this. */
  position: LngLat | null;
  error: string | null;
}

export type LocationEvent =
  | { type: 'REQUEST' }
  | { type: 'GRANT'; position: LngLat }
  | { type: 'DENY' }
  | { type: 'UNAVAILABLE' }
  | { type: 'RESET' };

export const initialLocationState: LocationState = {
  status: 'idle',
  position: null,
  error: null,
};

export function locationReducer(state: LocationState, event: LocationEvent): LocationState {
  switch (event.type) {
    case 'REQUEST':
      return { ...state, status: 'requesting', error: null };
    case 'GRANT':
      return { status: 'granted', position: event.position, error: null };
    case 'DENY':
      return { ...state, status: 'denied', error: 'Location permission denied' };
    case 'UNAVAILABLE':
      return { ...state, status: 'unavailable', error: 'Location services are off' };
    case 'RESET':
      return initialLocationState;
    default:
      return state;
  }
}

/** True once we've resolved the ask — granted or not — and can render the map. */
export function locationResolved(state: LocationState): boolean {
  return state.status === 'granted' || state.status === 'denied' || state.status === 'unavailable';
}
