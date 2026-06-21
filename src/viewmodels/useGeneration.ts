import { useCallback, useReducer } from 'react';
import { useAction } from 'convex/react';
import { api } from '@convex/_generated/api';
import { toGhostRoute, type RouteActionResult } from '@/services/mappers';
import {
  canStart,
  genReducer,
  initialGenState,
  type GenMode,
} from './generationMachine';

/**
 * Orchestrates the generate/describe flow: holds the state machine and calls
 * the Convex actions. Views consume only the returned state + callbacks.
 */
export function useGeneration() {
  const [state, dispatch] = useReducer(genReducer, initialGenState);
  const generateRoute = useAction(api.generate.generateRoute);
  const describeRoute = useAction(api.generate.describeRoute);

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
        let result: RouteActionResult;
        if (state.mode === 'describe') {
          result = (await describeRoute({
            prompt: input.prompt ?? '',
            neighborhoodSlug: state.neighborhoodSlug ?? undefined,
          })) as RouteActionResult;
        } else {
          result = (await generateRoute({
            neighborhoodSlug: state.neighborhoodSlug!,
            ideaIndex: input.ideaIndex,
          })) as RouteActionResult;
        }
        dispatch({ type: 'RESOLVE', route: toGhostRoute(result) });
      } catch (e) {
        dispatch({ type: 'REJECT', error: e instanceof Error ? e.message : 'Generation failed' });
      }
    },
    [state.mode, state.neighborhoodSlug, generateRoute, describeRoute],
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
