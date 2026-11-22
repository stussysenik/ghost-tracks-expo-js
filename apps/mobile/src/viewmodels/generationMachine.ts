import type { GhostRoute } from '@ghost/core/models';
import { DEMO_NEIGHBORHOODS } from '@ghost/core/models/neighborhoods';
import type { Neighborhood } from '@ghost/core/models/neighborhood';
import type { Sport } from '@ghost/core/models/shape';

/**
 * Pure generation state machine (port of the original XState flow):
 *   idle → selectingShape → generating → success | failure
 * Kept as a plain reducer so it is dependency-free and unit-testable.
 */

export type GenMode = 'generate' | 'describe' | 'draw';
export type GenStatus = 'idle' | 'selectingShape' | 'generating' | 'success' | 'failure';

export interface GenState {
  status: GenStatus;
  mode: GenMode;
  sport: Sport;
  neighborhoodSlug: string | null;
  /** Seeded demo areas plus every place the user has searched for. */
  places: readonly Neighborhood[];
  route: GhostRoute | null;
  error: string | null;
}

export type GenEvent =
  | { type: 'SET_MODE'; mode: GenMode }
  | { type: 'SELECT_SPORT'; sport: Sport }
  | { type: 'SELECT_NEIGHBORHOOD'; slug: string }
  | { type: 'ADD_PLACE'; place: Neighborhood }
  | { type: 'START' }
  | { type: 'RESOLVE'; route: GhostRoute }
  | { type: 'REJECT'; error: string }
  | { type: 'RESET' };

export const initialGenState: GenState = {
  status: 'idle',
  mode: 'generate',
  sport: 'running',
  neighborhoodSlug: null,
  places: DEMO_NEIGHBORHOODS,
  route: null,
  error: null,
};

export function genReducer(state: GenState, event: GenEvent): GenState {
  switch (event.type) {
    case 'SET_MODE':
      return { ...initialGenState, mode: event.mode, sport: state.sport };
    case 'SELECT_SPORT':
      return { ...state, sport: event.sport };
    case 'SELECT_NEIGHBORHOOD':
      return { ...state, neighborhoodSlug: event.slug, status: 'selectingShape' };
    case 'ADD_PLACE': {
      const known = state.places.some((p) => p.slug === event.place.slug);
      return {
        ...state,
        places: known ? state.places : [...state.places, event.place],
      };
    }
    case 'START':
      return { ...state, status: 'generating', error: null };
    case 'RESOLVE':
      return { ...state, status: 'success', route: event.route, error: null };
    case 'REJECT':
      return { ...state, status: 'failure', error: event.error };
    case 'RESET':
      return { ...initialGenState, mode: state.mode };
    default:
      return state;
  }
}

/** Describe mode can start without a neighborhood (one is auto-picked). */
export function canStart(state: GenState): boolean {
  if (state.status === 'generating') return false;
  return state.mode === 'describe' ? true : Boolean(state.neighborhoodSlug);
}
