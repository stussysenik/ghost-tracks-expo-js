import { useCallback, useReducer } from 'react';
import { api } from '@/services/api';
import { describeToGhostRoute } from '@/services/mappers';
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
  const reset = useCallback(() => dispatch({ type: 'RESET' }), []);

  const run = useCallback(
    async (input: { ideaIndex?: number; prompt?: string }) => {
      dispatch({ type: 'START' });
      try {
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
    [state.neighborhoodSlug],
  );

  return {
    state,
    canStart: canStart(state),
    setMode,
    selectNeighborhood,
    run,
    reset,
  };
}
