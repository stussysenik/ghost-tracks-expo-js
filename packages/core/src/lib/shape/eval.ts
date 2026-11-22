/**
 * Shape evals — the data-oriented proof that a path is any good.
 *
 * Every function here is pure: NormalizedPoint[] → a number or a small
 * report. They are the "data evals" the product rests on — the same signals
 * a human inspector would judge a Strava-art route on, made falsifiable and
 * unit-testable. Compose them into a ShapeScore (see scoreShape) to rank and
 * compare shapes, or to drive sport-fit generation.
 */

import type { NormalizedPoint } from '../../models/geo';

const EPS = 1e-6;

/** Euclidean distance between two normalized points. */
export function dist(a: NormalizedPoint, b: NormalizedPoint): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/** Total perimeter length in normalized units. */
export function pathLength(pts: NormalizedPoint[]): number {
  let total = 0;
  for (let i = 1; i < pts.length; i++) total += dist(pts[i - 1], pts[i]);
  return total;
}

/** True when the path returns to its start (a closed loop). */
export function isClosed(pts: NormalizedPoint[], tol = 1e-3): boolean {
  if (pts.length < 3) return false;
  return dist(pts[0], pts[pts.length - 1]) < tol;
}

/** Shoelace polygon area (absolute), assumes an ordered ring. */
export function polygonArea(pts: NormalizedPoint[]): number {
  let area = 0;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    area += a.x * b.y - b.x * a.y;
  }
  return Math.abs(area) / 2;
}

/** Axis-aligned bounding box as {minX, minY, maxX, maxY}. */
function bbox(pts: NormalizedPoint[]) {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const p of pts) {
    if (p.x < minX) minX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.x > maxX) maxX = p.x;
    if (p.y > maxY) maxY = p.y;
  }
  return { minX, minY, maxX, maxY };
}

/**
 * How much of its own bounding box the path encloses — a qualitative
 * "uses the space" signal. 0..1 (a tight loop fills more than a thin line).
 */
export function fillRatio(pts: NormalizedPoint[]): number {
  if (pts.length < 3) return 0;
  const b = bbox(pts);
  const boxArea = Math.max((b.maxX - b.minX) * (b.maxY - b.minY), EPS);
  return Math.min(1, polygonArea(pts) / boxArea);
}

/** Do two proper segments (a,b) and (c,d) cross, excluding shared endpoints? */
function segmentsCross(
  a: NormalizedPoint,
  b: NormalizedPoint,
  c: NormalizedPoint,
  d: NormalizedPoint,
): boolean {
  const d1 = cross(c, d, a);
  const d2 = cross(c, d, b);
  const d3 = cross(a, b, c);
  const d4 = cross(a, b, d);
  if (((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0))) {
    return true;
  }
  return false;
}

function cross(o: NormalizedPoint, a: NormalizedPoint, b: NormalizedPoint): number {
  return (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
}

/**
 * Count of self-intersections — the key "is this a tangled mess" signal.
 * A clean loop scores 0; a figure-eight scores 1. O(n²) but n is small.
 */
export function selfIntersections(pts: NormalizedPoint[]): number {
  let count = 0;
  const n = pts.length;
  if (n < 4) return 0;
  for (let i = 0; i < n - 1; i++) {
    for (let j = i + 2; j < n - 1; j++) {
      if (i === 0 && j === n - 1) continue;
      if (segmentsCross(pts[i], pts[i + 1], pts[j], pts[j + 1])) count++;
    }
  }
  return count;
}

/**
 * Mirror-symmetry score about the vertical center line — a qualitative
 * "recognizable / balanced" signal. 1 = perfect mirror, 0 = none. Compares
 * each point to the nearest point on the mirrored side.
 */
export function symmetryScore(pts: NormalizedPoint[]): number {
  if (pts.length < 2) return 1;
  const { minX, maxX } = bbox(pts);
  const mid = (minX + maxX) / 2;
  const span = Math.max(maxX - minX, EPS);
  let err = 0;
  for (const p of pts) {
    const mirrorX = 2 * mid - p.x;
    let best = Infinity;
    for (const q of pts) {
      const d = Math.hypot(q.x - mirrorX, q.y - p.y);
      if (d < best) best = d;
    }
    err += best;
  }
  const meanErr = err / pts.length;
  // Normalize against the bbox width: a mean error of 0 → 1, ≥ half-span → 0.
  return Math.max(0, 1 - meanErr / (span / 2));
}

/**
 * Turn complexity — count of sharp direction changes per unit length. A
 * smooth loop scores low; a spiky star scores high. Normalized to roughly
 * 0..1 against a "very jagged" reference.
 */
export function turnComplexity(pts: NormalizedPoint[]): number {
  if (pts.length < 3) return 0;
  let sharp = 0;
  for (let i = 1; i < pts.length - 1; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    const c = pts[i + 1];
    const v1x = b.x - a.x;
    const v1y = b.y - a.y;
    const v2x = c.x - b.x;
    const v2y = c.y - b.y;
    const dot = v1x * v2x + v1y * v2y;
    const m1 = Math.hypot(v1x, v1y);
    const m2 = Math.hypot(v2x, v2y);
    if (m1 < EPS || m2 < EPS) continue;
    const cosang = Math.max(-1, Math.min(1, dot / (m1 * m2)));
    const ang = Math.acos(cosang);
    if (ang > Math.PI / 4) sharp++;
  }
  const len = pathLength(pts) || 1;
  return Math.min(1, sharp / (len * 4));
}

/** A scored, falsifiable summary of a shape's quality. */
export interface ShapeScore {
  /** 0..1 overall quality — the headline eval. */
  quality: number;
  closed: boolean;
  /** 0 = clean loop, higher = more tangles. */
  selfIntersections: number;
  /** 0..1 how well it fills its box. */
  fillRatio: number;
  /** 0..1 mirror symmetry. */
  symmetry: number;
  /** 0..1 jaggedness. */
  turnComplexity: number;
}

/**
 * Score a compiled shape. The headline `quality` blends the signals with
 * weights that reflect what makes Strava-art good: clean (no tangles),
 * balanced (symmetry), and space-filling, penalized for jaggedness.
 */
export function scoreShape(pts: NormalizedPoint[]): ShapeScore {
  const closed = isClosed(pts);
  const crossings = selfIntersections(pts);
  const fill = fillRatio(pts);
  const symmetry = symmetryScore(pts);
  const turns = turnComplexity(pts);

  const crossingPenalty = Math.min(1, crossings * 0.35);
  const closedBonus = closed ? 0.1 : 0;

  const quality = Math.max(
    0,
    Math.min(
      1,
      0.3 * fill + 0.25 * symmetry + 0.2 * (1 - turns) + closedBonus - crossingPenalty,
    ),
  );

  return {
    quality: round2(quality),
    closed,
    selfIntersections: crossings,
    fillRatio: round2(fill),
    symmetry: round2(symmetry),
    turnComplexity: round2(turns),
  };
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
