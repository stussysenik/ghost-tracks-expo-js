import { describe, it, expect } from 'vitest';
import {
  initialLocationState,
  locationReducer,
  locationResolved,
  type LocationState,
} from './locationMachine';
import type { LngLat } from '@ghost/core/models/geo';

const POS: LngLat = [14.437, 50.075];

function reduce(start: LocationState, events: Parameters<typeof locationReducer>[1][]) {
  return events.reduce(locationReducer, start);
}

describe('locationReducer', () => {
  it('starts idle with no position', () => {
    expect(initialLocationState).toEqual({
      status: 'idle',
      position: null,
      error: null,
    });
  });

  it('REQUEST → requesting', () => {
    const s = locationReducer(initialLocationState, { type: 'REQUEST' });
    expect(s.status).toBe('requesting');
    expect(s.error).toBeNull();
  });

  it('GRANT stores the position', () => {
    const s = locationReducer(initialLocationState, { type: 'GRANT', position: POS });
    expect(s.status).toBe('granted');
    expect(s.position).toEqual(POS);
  });

  it('DENY records a denial', () => {
    const s = locationReducer(initialLocationState, { type: 'DENY' });
    expect(s.status).toBe('denied');
    expect(s.error).toMatch(/denied/i);
  });

  it('UNAVAILABLE records services-off', () => {
    const s = locationReducer(initialLocationState, { type: 'UNAVAILABLE' });
    expect(s.status).toBe('unavailable');
    expect(s.error).toMatch(/off/i);
  });

  it('full flow: request → grant', () => {
    const s = reduce(initialLocationState, [
      { type: 'REQUEST' },
      { type: 'GRANT', position: POS },
    ]);
    expect(s.status).toBe('granted');
    expect(s.position).toEqual(POS);
  });

  it('RESET returns to idle', () => {
    const granted = locationReducer(initialLocationState, { type: 'GRANT', position: POS });
    const s = locationReducer(granted, { type: 'RESET' });
    expect(s).toEqual(initialLocationState);
  });

  it('ignores unknown events', () => {
    // @ts-expect-error testing the default branch
    const s = locationReducer(initialLocationState, { type: 'NOPE' });
    expect(s).toEqual(initialLocationState);
  });
});

describe('locationResolved', () => {
  it('true for granted/denied/unavailable', () => {
    expect(locationResolved(locationReducer(initialLocationState, { type: 'GRANT', position: POS }))).toBe(true);
    expect(locationResolved(locationReducer(initialLocationState, { type: 'DENY' }))).toBe(true);
    expect(locationResolved(locationReducer(initialLocationState, { type: 'UNAVAILABLE' }))).toBe(true);
  });

  it('false while idle or requesting', () => {
    expect(locationResolved(initialLocationState)).toBe(false);
    expect(locationResolved(locationReducer(initialLocationState, { type: 'REQUEST' }))).toBe(false);
  });
});
