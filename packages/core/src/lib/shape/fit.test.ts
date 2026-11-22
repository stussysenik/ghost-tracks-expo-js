import { describe, it, expect } from 'vitest';
import { fitExprToGhostRoute, fitExprToPoints } from './fit';
import type { BoundingBox } from '../../models/geo';
import { bboxCenter } from '../../models/geo';
import { compile } from './compile';

const BBOX: BoundingBox = [14.42, 50.085, 14.45, 50.1];
const META = { name: 'Test', emoji: '🧪', neighborhoodSlug: 'demo' };

describe('fitExprToPoints', () => {
  it('maps normalized points into the bbox', () => {
    const expr = { kind: 'loop', radius: 0.4, eccentricity: 1, points: 12 } as const;
    const pts = fitExprToPoints(expr, BBOX);
    expect(pts.length).toBeGreaterThan(0);
    for (const [lng, lat] of pts) {
      expect(lng).toBeGreaterThanOrEqual(BBOX[0]);
      expect(lng).toBeLessThanOrEqual(BBOX[2]);
      expect(lat).toBeGreaterThanOrEqual(BBOX[1]);
      expect(lat).toBeLessThanOrEqual(BBOX[3]);
    }
  });

  it('preserves the expr point count', () => {
    const expr = { kind: 'loop', radius: 0.4, eccentricity: 1, points: 16 } as const;
    expect(fitExprToPoints(expr, BBOX).length).toBe(compile(expr).length);
  });
});

describe('fitExprToGhostRoute', () => {
  it('pins the route inside the bbox', () => {
    const expr = { kind: 'loop', radius: 0.4, eccentricity: 1, points: 12 } as const;
    const route = fitExprToGhostRoute(expr, BBOX, META);
    for (const [lng, lat] of route.coordinates) {
      expect(lng).toBeGreaterThanOrEqual(BBOX[0]);
      expect(lng).toBeLessThanOrEqual(BBOX[2]);
      expect(lat).toBeGreaterThanOrEqual(BBOX[1]);
      expect(lat).toBeLessThanOrEqual(BBOX[3]);
    }
  });

  it('round-trips metadata onto the idea', () => {
    const expr = { kind: 'loop', radius: 0.4, eccentricity: 1, points: 12 } as const;
    const route = fitExprToGhostRoute(expr, BBOX, META);
    expect(route.idea.name).toBe('Test');
    expect(route.idea.emoji).toBe('🧪');
    expect(route.idea.neighborhoodSlug).toBe('demo');
    expect(route.idea.category).toBe('creature');
  });

  it('produces a non-zero distance for a real shape', () => {
    const expr = { kind: 'loop', radius: 0.4, eccentricity: 1, points: 16 } as const;
    const route = fitExprToGhostRoute(expr, BBOX, META);
    expect(route.distanceMeters).toBeGreaterThan(0);
    expect(route.grading.distanceKm).toBeGreaterThan(0);
  });

  it('a loop expr grades as closed', () => {
    const expr = { kind: 'loop', radius: 0.4, eccentricity: 1, points: 16 } as const;
    const route = fitExprToGhostRoute(expr, BBOX, META);
    expect(route.grading.shapeIsClosed).toBe(true);
  });

  it('an arc expr grades as open', () => {
    const expr = { kind: 'arc', startAngle: 0, endAngle: 1.5, radius: 0.4 } as const;
    const route = fitExprToGhostRoute(expr, BBOX, META);
    expect(route.grading.shapeIsClosed).toBe(false);
  });

  it('control points equal the drawn coordinates', () => {
    const expr = { kind: 'loop', radius: 0.4, eccentricity: 1, points: 12 } as const;
    const route = fitExprToGhostRoute(expr, BBOX, META);
    expect(route.idea.controlPoints).toEqual(route.coordinates);
  });

  it('bbox center stays near the bbox center (shape is centered)', () => {
    const expr = { kind: 'loop', radius: 0.4, eccentricity: 1, points: 20 } as const;
    const route = fitExprToGhostRoute(expr, BBOX, META);
    const c = bboxCenter(route.bbox);
    const cc = bboxCenter(BBOX);
    expect(Math.abs(c[0] - cc[0])).toBeLessThan(0.001);
    expect(Math.abs(c[1] - cc[1])).toBeLessThan(0.001);
  });
});
