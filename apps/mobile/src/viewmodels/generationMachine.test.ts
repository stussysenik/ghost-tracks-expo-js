import { describe, it, expect } from 'vitest';
import {
  genReducer,
  initialGenState,
  canStart,
  type GenState,
} from './generationMachine';
import type { GhostRoute } from '@ghost/core/models';

const fakeRoute = { idea: { name: 'X' } } as unknown as GhostRoute;

describe('genReducer', () => {
  it('selecting a neighborhood moves to selectingShape', () => {
    const s = genReducer(initialGenState, { type: 'SELECT_NEIGHBORHOOD', slug: 'vinohrady' });
    expect(s.status).toBe('selectingShape');
    expect(s.neighborhoodSlug).toBe('vinohrady');
  });

  it('ADD_PLACE appends a searched place once', () => {
    const place = {
      slug: 'osm-1',
      label: 'Berlin',
      icon: '📍',
      center: [13.4, 52.52] as [number, number],
      bbox: [13.2, 52.4, 13.6, 52.6] as [number, number, number, number],
      seedCity: 'Berlin',
    };
    let s = genReducer(initialGenState, { type: 'ADD_PLACE', place });
    s = genReducer(s, { type: 'ADD_PLACE', place });
    expect(s.places.filter((p) => p.slug === 'osm-1')).toHaveLength(1);
    expect(s.places.length).toBe(initialGenState.places.length + 1);
  });

  it('runs idle → generating → success', () => {
    let s: GenState = genReducer(initialGenState, { type: 'SELECT_NEIGHBORHOOD', slug: 'a' });
    s = genReducer(s, { type: 'START' });
    expect(s.status).toBe('generating');
    s = genReducer(s, { type: 'RESOLVE', route: fakeRoute });
    expect(s.status).toBe('success');
    expect(s.route).toBe(fakeRoute);
  });

  it('captures errors on REJECT', () => {
    const s = genReducer({ ...initialGenState, status: 'generating' }, { type: 'REJECT', error: 'boom' });
    expect(s.status).toBe('failure');
    expect(s.error).toBe('boom');
  });

  it('SET_MODE resets state but keeps the new mode', () => {
    const dirty: GenState = { ...initialGenState, neighborhoodSlug: 'x', status: 'success' };
    const s = genReducer(dirty, { type: 'SET_MODE', mode: 'describe' });
    expect(s.mode).toBe('describe');
    expect(s.neighborhoodSlug).toBeNull();
    expect(s.status).toBe('idle');
  });
});

describe('canStart', () => {
  it('generate mode requires a neighborhood', () => {
    expect(canStart(initialGenState)).toBe(false);
    expect(canStart({ ...initialGenState, neighborhoodSlug: 'a' })).toBe(true);
  });
  it('describe mode can start without a neighborhood', () => {
    expect(canStart({ ...initialGenState, mode: 'describe' })).toBe(true);
  });
  it('never starts while generating', () => {
    expect(canStart({ ...initialGenState, mode: 'describe', status: 'generating' })).toBe(false);
  });
});
