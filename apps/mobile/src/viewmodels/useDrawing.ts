import { useCallback, useMemo, useReducer } from 'react';
import type { BoundingBox } from '@ghost/core/models/geo';
import type { GhostRoute } from '@ghost/core/models';
import {
  buildDrawnRoute,
  liveScore,
  type ScreenPoint,
  type ShapeScore,
} from '@ghost/core/lib/shape/draw';

/**
 * The drawing flow: ready → drawing → committed.
 *
 * Owns the in-progress stroke and derives the live quality score from it (the
 * score the overlay renders as the user draws). Commit fits the finished
 * stroke into the live map bbox and produces a GhostRoute the screen can save
 * or export — no different from a generated one.
 *
 * Pure reducer core (below) so the transition logic is unit-testable without
 * React; the hook is just the wiring.
 */
export type DrawStatus = 'ready' | 'drawing' | 'committed';

export interface DrawState {
  status: DrawStatus;
  points: ScreenPoint[];
  route: GhostRoute | null;
}

export type DrawEvent =
  | { type: 'START' }
  | { type: 'ADD_POINT'; point: ScreenPoint }
  | { type: 'COMMIT'; bbox: BoundingBox; meta: DrawMeta }
  | { type: 'UNDO' }
  | { type: 'RESET' };

export interface DrawMeta {
  name: string;
  emoji: string;
  neighborhoodSlug: string;
}

export const initialDrawState: DrawState = {
  status: 'ready',
  points: [],
  route: null,
};

export function drawReducer(state: DrawState, event: DrawEvent): DrawState {
  switch (event.type) {
    case 'START':
      return { status: 'drawing', points: [], route: null };
    case 'ADD_POINT':
      return { ...state, points: [...state.points, event.point] };
    case 'COMMIT':
      return {
        status: 'committed',
        points: state.points,
        route: buildDrawnRoute(state.points, event.bbox, event.meta),
      };
    case 'UNDO':
      return { ...state, points: state.points.slice(0, -1) };
    case 'RESET':
      return initialDrawState;
    default:
      return state;
  }
}

export interface UseDrawing {
  state: DrawState;
  /** Live quality signal, or null while the stroke is too short to judge. */
  score: ShapeScore | null;
  canCommit: boolean;
  start: () => void;
  addPoint: (p: ScreenPoint) => void;
  commit: (bbox: BoundingBox, meta: DrawMeta) => void;
  undo: () => void;
  reset: () => void;
}

export function useDrawing(): UseDrawing {
  const [state, dispatch] = useReducer(drawReducer, initialDrawState);

  const score = useMemo(
    () => (state.points.length > 0 ? liveScore(state.points) : null),
    [state.points],
  );

  // A stroke needs a few points to be a shape worth saving.
  const canCommit = state.points.length >= 8;

  const start = useCallback(() => dispatch({ type: 'START' }), []);
  const addPoint = useCallback((p: ScreenPoint) => dispatch({ type: 'ADD_POINT', point: p }), []);
  const commit = useCallback(
    (bbox: BoundingBox, meta: DrawMeta) => dispatch({ type: 'COMMIT', bbox, meta }),
    [],
  );
  const undo = useCallback(() => dispatch({ type: 'UNDO' }), []);
  const reset = useCallback(() => dispatch({ type: 'RESET' }), []);

  return { state, score, canCommit, start, addPoint, commit, undo, reset };
}
