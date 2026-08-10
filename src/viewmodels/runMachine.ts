/**
 * The active-run state machine — pure, so it is unit-testable.
 *
 * Models a run as a finite state machine to eliminate impossible states (you
 * can't pause what isn't running, can't resume what isn't paused):
 *   idle → running ⇄ paused → stopped
 * The GPS shell (useRunTracking) feeds FIX events; the reducer never touches
 * the device. Distance/pace are derived in lib/run/stats from the timestamped
 * fix breadcrumb — time lives in the fixes, not in a stored clock.
 */
export type RunStatus = 'idle' | 'running' | 'paused' | 'stopped';

export interface RunState {
  status: RunStatus;
  /** GPS breadcrumb accumulated while running (cleared on reset). */
  fixes: { position: readonly [number, number]; timestamp: number }[];
}

export type RunEvent =
  | { type: 'START' }
  | { type: 'FIX'; position: readonly [number, number]; timestamp: number }
  | { type: 'PAUSE' }
  | { type: 'RESUME' }
  | { type: 'STOP' }
  | { type: 'RESET' };

export const initialRunState: RunState = {
  status: 'idle',
  fixes: [],
};

export function runReducer(state: RunState, event: RunEvent): RunState {
  switch (event.type) {
    case 'START':
      if (state.status === 'running') return state;
      return { status: 'running', fixes: [] };
    case 'FIX':
      if (state.status !== 'running') return state;
      return { ...state, fixes: [...state.fixes, { position: event.position, timestamp: event.timestamp }] };
    case 'PAUSE':
      if (state.status !== 'running') return state;
      return { ...state, status: 'paused' };
    case 'RESUME':
      if (state.status !== 'paused') return state;
      return { ...state, status: 'running' };
    case 'STOP':
      if (state.status === 'idle' || state.status === 'stopped') return state;
      return { ...state, status: 'stopped' };
    case 'RESET':
      return initialRunState;
    default:
      return state;
  }
}
