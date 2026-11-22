import { describe, it, expect } from 'vitest';
import {
  screenToNormalized,
  captureToFreeform,
  liveScore,
  buildDrawnRoute,
  MIN_DRAW_POINTS,
  type ScreenPoint,
} from './draw';
import { scoreShape } from './eval';
import type { BoundingBox } from '../../models/geo';

const BBOX: BoundingBox = [14.42, 50.08, 14.45, 50.1];

/**
 * A clean circular loop drawn in screen space. Closed: the last point returns
 * to the start (25 samples over a full turn), so isClosed detects it.
 */
function loopStroke(): ScreenPoint[] {
  return Array.from({ length: 25 }, (_, i) => {
    const a = (i / 24) * Math.PI * 2;
    return { x: 150 + 100 * Math.cos(a), y: 150 + 100 * Math.sin(a) };
  });
}

/** A jagged zig-zag stroke — high turn complexity, low quality. */
function zigzagStroke(): ScreenPoint[] {
  return Array.from({ length: 20 }, (_, i) => ({
    x: i * 20,
    y: i % 2 === 0 ? 0 : 150,
  }));
}

describe('screenToNormalized', () => {
  it('maps stroke into 0..1 box regardless of screen position/scale', () => {
    const pts = screenToNormalized(loopStroke());
    const xs = pts.map((p) => p.x);
    const ys = pts.map((p) => p.y);
    expect(Math.min(...xs)).toBeCloseTo(0, 5);
    expect(Math.max(...xs)).toBeCloseTo(1, 5);
    expect(Math.min(...ys)).toBeCloseTo(0, 5);
    expect(Math.max(...ys)).toBeCloseTo(1, 5);
  });

  it('is translation invariant — same shape, offset origin', () => {
    const a = screenToNormalized(loopStroke());
    const b = screenToNormalized(loopStroke().map((p) => ({ x: p.x + 500, y: p.y + 300 })));
    expect(b.length).toBe(a.length);
    for (let i = 0; i < a.length; i++) {
      expect(b[i].x).toBeCloseTo(a[i].x, 10);
      expect(b[i].y).toBeCloseTo(a[i].y, 10);
    }
  });
});

describe('captureToFreeform', () => {
  it('wraps normalized points into the freeform primitive', () => {
    const expr = captureToFreeform(loopStroke());
    expect(expr.kind).toBe('freeform');
    if (expr.kind !== 'freeform') throw new Error('unexpected');
    expect(expr.points.length).toBe(loopStroke().length);
    expect(expr.points[0].x).toBeGreaterThanOrEqual(0);
    expect(expr.points[0].x).toBeLessThanOrEqual(1);
  });
});

describe('liveScore', () => {
  it('returns null until enough points are drawn', () => {
    expect(liveScore(loopStroke().slice(0, MIN_DRAW_POINTS - 1))).toBeNull();
  });

  it('scores a clean loop higher than a jagged zig-zag', () => {
    const loop = liveScore(loopStroke());
    const zig = liveScore(zigzagStroke());
    expect(loop).not.toBeNull();
    expect(zig).not.toBeNull();
    expect(loop!.quality).toBeGreaterThan(zig!.quality);
  });

  it('matches scoreShape on the same normalized points', () => {
    const pts = loopStroke();
    expect(liveScore(pts)).toEqual(scoreShape(screenToNormalized(pts)));
  });
});

describe('buildDrawnRoute', () => {
  it('fits the stroke into the given bbox (location from map)', () => {
    const route = buildDrawnRoute(loopStroke(), BBOX, {
      name: 'My Loop',
      emoji: '✏️',
      neighborhoodSlug: 'demo',
    });
    expect(route.coordinates.length).toBe(loopStroke().length);
    for (const [lng, lat] of route.coordinates) {
      expect(lng).toBeGreaterThanOrEqual(BBOX[0]);
      expect(lng).toBeLessThanOrEqual(BBOX[2]);
      expect(lat).toBeGreaterThanOrEqual(BBOX[1]);
      expect(lat).toBeLessThanOrEqual(BBOX[3]);
    }
  });

  it('derives honest grading signals from the shape', () => {
    const route = buildDrawnRoute(loopStroke(), BBOX, {
      name: 'Loop',
      emoji: '✏️',
      neighborhoodSlug: 'demo',
    });
    expect(route.grading.distanceKm).toBeGreaterThan(0);
    expect(route.grading.isLoop).toBe(true);
    expect(route.distanceMeters).toBeGreaterThan(0);
  });

  it('round-trips idea metadata', () => {
    const route = buildDrawnRoute(zigzagStroke(), BBOX, {
      name: 'Squiggle',
      emoji: '🌀',
      neighborhoodSlug: 'riverside',
    });
    expect(route.idea).toMatchObject({
      name: 'Squiggle',
      emoji: '🌀',
      category: 'geometric',
      neighborhoodSlug: 'riverside',
    });
  });
});
