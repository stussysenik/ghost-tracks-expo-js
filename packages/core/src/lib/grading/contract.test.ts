import { describe, it, expect } from 'vitest';
import {
  gradeLoop,
  gradeDistance,
  gradeRepeat,
  gradeRoute,
} from './contract';

describe('gradeLoop', () => {
  it('marks a closed loop that closes as good', () => {
    expect(gradeLoop(true, true)).toEqual({ label: 'Loop ✓', tone: 'good' });
  });
  it('marks a closed shape that fails to close as bad', () => {
    expect(gradeLoop(false, true)).toEqual({ label: 'Loop ✗', tone: 'bad' });
  });
  it('marks an open shape as neutral, not bad', () => {
    expect(gradeLoop(false, false)).toEqual({ label: 'Point to point', tone: 'neutral' });
  });
});

describe('gradeDistance', () => {
  it('marks an on-target route as good', () => {
    expect(gradeDistance(5.0, 5.0, false).tone).toBe('good');
  });
  it('reports a best-effort miss honestly as warn', () => {
    const g = gradeDistance(4.2, 5.0, true);
    expect(g.tone).toBe('warn');
    expect(g.label).toContain('off target');
    expect(g.achievedKm).toBe(4.2);
  });
  it('is neutral with no target', () => {
    expect(gradeDistance(3.0, null, false).tone).toBe('neutral');
  });
});

describe('gradeRepeat', () => {
  it('escalates good → warn → bad', () => {
    expect(gradeRepeat(0.2).tone).toBe('good');
    expect(gradeRepeat(0.4).tone).toBe('warn');
    expect(gradeRepeat(0.6).tone).toBe('bad');
  });
});

describe('gradeRoute', () => {
  it('combines all three grades', () => {
    const g = gradeRoute({
      isLoop: true,
      shapeIsClosed: true,
      distanceKm: 5,
      targetKm: 5,
      bestEffort: false,
      repeatRatio: 0.2,
    });
    expect(g.loop.tone).toBe('good');
    expect(g.distance.tone).toBe('good');
    expect(g.repeat.tone).toBe('good');
  });
});
