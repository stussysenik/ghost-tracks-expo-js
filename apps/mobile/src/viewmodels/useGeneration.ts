import { useCallback, useReducer } from 'react';
import { api } from '@/services/api';
import { describeToGhostRoute } from '@/services/mappers';
import { searchPlaces } from '@/services/geocode';
import type { BoundingBox, Neighborhood } from '@ghost/core/models';
import { DEMO_NEIGHBORHOODS } from '@ghost/core/models/neighborhoods';
import {
  canStart,
  genReducer,
  initialGenState,
  type GenMode,
} from './generationMachine';

/**
 * Orchestrates the generate/describe flow: holds the state machine and calls
 * the FastAPI backend (or demo seeds when no backend is configured). Views
 * consume only the returned state + callbacks.
 */
export function useGeneration() {
  const [state, dispatch] = useReducer(genReducer, initialGenState);

  const setMode = useCallback((mode: GenMode) => dispatch({ type: 'SET_MODE', mode }), []);
  const selectNeighborhood = useCallback(
    (slug: string) => dispatch({ type: 'SELECT_NEIGHBORHOOD', slug }),
    [],
  );
  const selectSport = useCallback(
    (sport: typeof state.sport) => dispatch({ type: 'SELECT_SPORT', sport }),
    [],
  );
  const reset = useCallback(() => dispatch({ type: 'RESET' }), []);

  const run = useCallback(
    async (input: { ideaIndex?: number; prompt?: string }) => {
      dispatch({ type: 'START' });
      try {
        if (state.mode === 'generate') {
          // Sport-aware summon: pick the sport's natural shape, fit it to the
          // chosen neighborhood (demo bbox when none chosen yet).
          const hood = state.places.find((n) => n.slug === state.neighborhoodSlug);
          const bbox: BoundingBox = hood?.bbox ?? DEMO_NEIGHBORHOODS[0].bbox;
          const route = await api.generate({
            sport: state.sport,
            bbox,
            neighborhoodSlug: hood?.slug ?? DEMO_NEIGHBORHOODS[0].slug,
          });
          dispatch({ type: 'RESOLVE', route });
          return;
        }
        const description = input.prompt?.trim() || 'a friendly loop';
        const result = await api.describe({ description });
        dispatch({
          type: 'RESOLVE',
          route: describeToGhostRoute(result, state.neighborhoodSlug ?? result.neighborhood),
        });
      } catch (e) {
        dispatch({ type: 'REJECT', error: e instanceof Error ? e.message : 'Generation failed' });
      }
    },
    [state.mode, state.sport, state.neighborhoodSlug, state.places],
  );

  /**
   * Search anywhere on Earth (OSM/Nominatim) and make the top hit the active
   * area. Returns the selected place, or null when nothing matched — the
   * seeded chips remain the offline floor.
   */
  const searchNeighborhood = useCallback(
    async (query: string): Promise<Neighborhood | null> => {
      const results = await searchPlaces(query);
      const top = results[0];
      if (!top) return null;
      dispatch({ type: 'ADD_PLACE', place: top });
      dispatch({ type: 'SELECT_NEIGHBORHOOD', slug: top.slug });
      return top;
    },
    [],
  );

  return {
    state,
    canStart: canStart(state),
    setMode,
    selectNeighborhood,
    selectSport,
    searchNeighborhood,
    run,
    reset,
  };
}
