import { describe, it, expect } from 'vitest';
import {
  exprIsClosed,
  exprCategory,
  sportFitScore,
  SPORT_PROFILES,
  isSport,
  type ShapeExpr,
} from './shape';

const loop: ShapeExpr = { kind: 'loop', radius: 0.3, eccentricity: 0, points: 32 };
const line: ShapeExpr = { kind: 'line', angle: 0, length: 0.5 };
const freeform: ShapeExpr = { kind: 'freeform', points: [{ x: 0.1, y: 0.1 }] };

describe('exprIsClosed', () => {
  it('a loop is closed', () => {
    expect(exprIsClosed(loop)).toBe(true);
  });
  it('a line is not closed', () => {
    expect(exprIsClosed(line)).toBe(false);
  });
  it('a transform of a loop stays closed', () => {
    expect(exprIsClosed({ kind: 'transform', child: loop, rotate: 1 })).toBe(true);
  });
  it('compose is closed only if all parts are', () => {
    expect(exprIsClosed({ kind: 'compose', parts: [loop, loop] })).toBe(true);
    expect(exprIsClosed({ kind: 'compose', parts: [loop, line] })).toBe(false);
  });
});

describe('exprCategory', () => {
  it('freeform and line are geometric', () => {
    expect(exprCategory(freeform)).toBe('geometric');
    expect(exprCategory(line)).toBe('geometric');
  });
  it('loop-derived are creature', () => {
    expect(exprCategory(loop)).toBe('creature');
  });
});

describe('sportFitScore', () => {
  it('a loop fits running better than a line', () => {
    const running = SPORT_PROFILES.running;
    expect(sportFitScore(loop, running)).toBeGreaterThan(sportFitScore(line, running));
  });
  it('an open line fits hiking better than a loop', () => {
    const hiking = SPORT_PROFILES.hiking;
    expect(sportFitScore(line, hiking)).toBeGreaterThan(sportFitScore(loop, hiking));
  });
  it('scores stay within 0..1', () => {
    for (const profile of Object.values(SPORT_PROFILES)) {
      for (const expr of [loop, line, freeform]) {
        const s = sportFitScore(expr, profile);
        expect(s).toBeGreaterThanOrEqual(0);
        expect(s).toBeLessThanOrEqual(1);
      }
    }
  });
});

describe('isSport', () => {
  it('accepts valid sports, rejects junk', () => {
    expect(isSport('running')).toBe(true);
    expect(isSport('cycling')).toBe(true);
    expect(isSport('swimming')).toBe(false);
    expect(isSport(42)).toBe(false);
  });
});
