import { describe, it, expect } from 'vitest';
import {
  scoreShape,
  selfIntersections,
  symmetryScore,
  fillRatio,
  isClosed,
  turnComplexity,
  pathLength,
} from './eval';
import { compile } from './compile';
import type { NormalizedPoint } from '../../models/geo';
import type { ShapeExpr } from '../../models/shape';

const loop: ShapeExpr = { kind: 'loop', radius: 0.3, eccentricity: 0, points: 32 };

/** A circle centered at (cx, 0.5). */
function circle(cx: number, r: number, n: number): NormalizedPoint[] {
  const pts: NormalizedPoint[] = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2;
    pts.push({ x: cx + r * Math.cos(t), y: 0.5 + r * Math.sin(t) });
  }
  return pts;
}

/**
 * A figure-eight: two overlapping circles (a Venn diagram). Their
 * boundaries cross twice — a genuine self-intersection, not a shared
 * vertex — so it exercises the crossing detector properly.
 */
function figureEight(): NormalizedPoint[] {
  return [...circle(0.35, 0.22, 24), ...circle(0.65, 0.22, 24)];
}

/** A jagged star: many sharp turns. */
function star(): NormalizedPoint[] {
  const pts: NormalizedPoint[] = [];
  for (let i = 0; i < 10; i++) {
    const ang = (i / 10) * Math.PI * 2;
    const r = i % 2 === 0 ? 0.3 : 0.15;
    pts.push({ x: 0.5 + r * Math.cos(ang), y: 0.5 + r * Math.sin(ang) });
  }
  return pts;
}

describe('eval primitives', () => {
  it('isClosed detects a closed ring', () => {
    const ring = compile(loop);
    const closed: NormalizedPoint[] = [...ring, { x: ring[0].x, y: ring[0].y }];
    expect(isClosed(closed)).toBe(true);
    expect(isClosed(ring)).toBe(false);
  });

  it('pathLength is positive', () => {
    expect(pathLength(compile(loop))).toBeGreaterThan(0);
  });
});

describe('selfIntersections', () => {
  it('a clean loop has none', () => {
    expect(selfIntersections(compile(loop))).toBe(0);
  });

  it('a figure-eight has at least one', () => {
    expect(selfIntersections(figureEight())).toBeGreaterThanOrEqual(1);
  });
});

describe('symmetryScore', () => {
  it('a perfect circle is symmetric', () => {
    expect(symmetryScore(compile(loop))).toBeGreaterThan(0.9);
  });

  it('an asymmetric shape scores lower than a circle', () => {
    const asym: NormalizedPoint[] = [
      { x: 0.2, y: 0.2 },
      { x: 0.8, y: 0.3 },
      { x: 0.7, y: 0.8 },
      { x: 0.3, y: 0.7 },
    ];
    expect(symmetryScore(asym)).toBeLessThan(symmetryScore(compile(loop)));
  });
});

describe('fillRatio', () => {
  it('a loop fills more of its box than a thin line', () => {
    const line: NormalizedPoint[] = [
      { x: 0.1, y: 0.5 },
      { x: 0.9, y: 0.5 },
    ];
    expect(fillRatio(compile(loop))).toBeGreaterThan(fillRatio(line));
  });
});

describe('turnComplexity', () => {
  it('a star is more complex than a circle', () => {
    expect(turnComplexity(star())).toBeGreaterThan(turnComplexity(compile(loop)));
  });
});

describe('scoreShape', () => {
  it('ranks a clean loop above a tangled one', () => {
    const good = scoreShape(compile(loop));
    const bad = scoreShape(figureEight());
    expect(good.quality).toBeGreaterThan(bad.quality);
  });

  it('penalizes self-intersections explicitly', () => {
    const s = scoreShape(figureEight());
    expect(s.selfIntersections).toBeGreaterThanOrEqual(1);
  });

  it('a loop is marked closed', () => {
    const ring = compile(loop);
    const closed: NormalizedPoint[] = [...ring, { x: ring[0].x, y: ring[0].y }];
    expect(scoreShape(closed).closed).toBe(true);
  });

  it('quality stays within 0..1', () => {
    for (const shape of [compile(loop), figureEight(), star()]) {
      const s = scoreShape(shape);
      expect(s.quality).toBeGreaterThanOrEqual(0);
      expect(s.quality).toBeLessThanOrEqual(1);
      expect(s.fillRatio).toBeGreaterThanOrEqual(0);
      expect(s.symmetry).toBeGreaterThanOrEqual(0);
      expect(s.turnComplexity).toBeGreaterThanOrEqual(0);
    }
  });
});
