import { describe, it, expect } from 'vitest';
import { initialRunState, runReducer, type RunState } from './runMachine';
import type { LngLat } from '@ghost/core/models/geo';

const P: LngLat = [14.437, 50.075];

function reduce(start: RunState, events: Parameters<typeof runReducer>[1][]) {
  return events.reduce(runReducer, start);
}

describe('runReducer', () => {
  it('starts idle with no fixes', () => {
    expect(initialRunState).toEqual({ status: 'idle', fixes: [] });
  });

  it('START → running, clears prior fixes', () => {
    const s = runReducer(initialRunState, { type: 'START' });
    expect(s.status).toBe('running');
    expect(s.fixes).toEqual([]);
  });

  it('FIX accumulates only while running', () => {
    const running = runReducer(initialRunState, { type: 'START' });
    const s = runReducer(running, { type: 'FIX', position: P, timestamp: 1000 });
    expect(s.fixes).toHaveLength(1);
    expect(s.fixes[0]).toEqual({ position: P, timestamp: 1000 });
  });

  it('FIX is ignored while idle', () => {
    const s = runReducer(initialRunState, { type: 'FIX', position: P, timestamp: 1000 });
    expect(s.fixes).toHaveLength(0);
  });

  it('FIX is ignored while paused', () => {
    const paused = reduce(initialRunState, [{ type: 'START' }, { type: 'PAUSE' }]);
    const s = runReducer(paused, { type: 'FIX', position: P, timestamp: 1000 });
    expect(s.fixes).toHaveLength(0);
  });

  it('PAUSE only from running', () => {
    expect(runReducer(initialRunState, { type: 'PAUSE' }).status).toBe('idle');
    const running = runReducer(initialRunState, { type: 'START' });
    expect(runReducer(running, { type: 'PAUSE' }).status).toBe('paused');
  });

  it('RESUME only from paused', () => {
    const running = runReducer(initialRunState, { type: 'START' });
    expect(runReducer(running, { type: 'RESUME' }).status).toBe('running');
    const paused = runReducer(running, { type: 'PAUSE' });
    expect(runReducer(paused, { type: 'RESUME' }).status).toBe('running');
  });

  it('STOP from running and paused', () => {
    const running = runReducer(initialRunState, { type: 'START' });
    expect(runReducer(running, { type: 'STOP' }).status).toBe('stopped');
    const paused = runReducer(running, { type: 'PAUSE' });
    expect(runReducer(paused, { type: 'STOP' }).status).toBe('stopped');
  });

  it('STOP is ignored when idle', () => {
    expect(runReducer(initialRunState, { type: 'STOP' }).status).toBe('idle');
  });

  it('full lifecycle: start → fixes → pause → resume → stop → reset', () => {
    const s = reduce(initialRunState, [
      { type: 'START' },
      { type: 'FIX', position: P, timestamp: 1000 },
      { type: 'FIX', position: P, timestamp: 2000 },
      { type: 'PAUSE' },
      { type: 'RESUME' },
      { type: 'FIX', position: P, timestamp: 3000 },
      { type: 'STOP' },
    ]);
    expect(s.status).toBe('stopped');
    expect(s.fixes).toHaveLength(3);
    const reset = runReducer(s, { type: 'RESET' });
    expect(reset).toEqual(initialRunState);
  });
});
