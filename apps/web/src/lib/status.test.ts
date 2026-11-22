import { describe, expect, it } from 'vitest';
import { canTransition, type SurfaceStatus } from './status';

describe('IxDF status vocabulary', () => {
  it('starts at idle and only moves to loading', () => {
    expect(canTransition('idle', 'loading')).toBe(true);
    expect(canTransition('idle', 'success')).toBe(false);
  });

  it('resolves loading into one of three honest outcomes', () => {
    expect(canTransition('loading', 'empty')).toBe(true);
    expect(canTransition('loading', 'error')).toBe(true);
    expect(canTransition('loading', 'success')).toBe(true);
  });

  it('never treats a spinner as an answer', () => {
    expect(canTransition('empty', 'loading')).toBe(false);
    const states: SurfaceStatus[] = ['idle', 'loading', 'empty', 'error', 'success'];
    expect(states).toHaveLength(5);
  });

  it('always permits recovery to idle', () => {
    for (const from of ['empty', 'error', 'success'] as const) {
      expect(canTransition(from, 'idle')).toBe(true);
    }
  });
});
