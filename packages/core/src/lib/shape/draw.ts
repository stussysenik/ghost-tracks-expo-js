/**
 * The drawing seam — turns a freehand stroke into a scored, savable route.
 *
 * Pure only: no React, no I/O. The overlay captures screen points; this
 * module normalizes them, scores them live through the eval engine, and — on
 * commit — fits the shape into the live map bbox to produce a GhostRoute.
 *
 * This is the "design on the map + customizability" slice the DSL was built
 * to enable: freeform is the draw primitive, compile turns it into geometry,
 * scoreShape is the live quality signal.
 */
import type { BoundingBox, LngLat, NormalizedPoint } from '../../models/geo';
import { bboxOf, normalizedToLngLat, pathLengthMeters } from '../../models/geo';
import type { GhostRoute, ShapeExpr } from '../../models';
import { isClosed, scoreShape, type ShapeScore } from './eval';

export type { ShapeScore } from './eval';

/** A raw screen-space touch point (px from a PanResponder event). */
export interface ScreenPoint {
  x: number;
  y: number;
}

/** Few points → shape is too small to judge. Mirrors eval's minimums. */
export const MIN_DRAW_POINTS = 8;

/** Map screen px into 0..1 normalized space within the stroke's own bbox. */
export function screenToNormalized(points: ScreenPoint[]): NormalizedPoint[] {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const p of points) {
    if (p.x < minX) minX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.x > maxX) maxX = p.x;
    if (p.y > maxY) maxY = p.y;
  }
  const w = maxX - minX || 1;
  const h = maxY - minY || 1;
  return points.map((p) => ({ x: (p.x - minX) / w, y: (p.y - minY) / h }));
}

/** Wrap normalized points into the freeform primitive. */
export function captureToFreeform(points: ScreenPoint[]): ShapeExpr {
  return { kind: 'freeform', points: screenToNormalized(points) };
}

/**
 * Live quality signal for an in-progress stroke. Returns null until there are
 * enough points to judge — the overlay shows a "keep drawing" nudge then.
 */
export function liveScore(points: ScreenPoint[]): ShapeScore | null {
  if (points.length < MIN_DRAW_POINTS) return null;
  return scoreShape(screenToNormalized(points));
}

/**
 * Commit a finished stroke into a real route, fitted into `bbox` (the live map
 * viewport). The shape's *proportions* come from the stroke; its *location*
 * comes from the map — so the same drawing lands on the streets under it.
 */
export function buildDrawnRoute(
  points: ScreenPoint[],
  bbox: BoundingBox,
  meta: { name: string; emoji: string; neighborhoodSlug: string },
): GhostRoute {
  const norm = screenToNormalized(points);
  const coordinates = norm.map((p) => normalizedToLngLat(p, bbox));
  const score = scoreShape(norm);

  return {
    idea: {
      name: meta.name,
      emoji: meta.emoji,
      category: 'geometric',
      controlPoints: coordinates,
      neighborhoodSlug: meta.neighborhoodSlug,
    },
    coordinates,
    bbox: bboxOf(coordinates),
    distanceMeters: pathLengthMeters(coordinates),
    grading: {
      distanceKm: pathLengthMeters(coordinates) / 1000,
      durationMinutes: Math.round((pathLengthMeters(coordinates) / 1000) * 12),
      targetDistanceKm: null,
      bestEffort: false,
      repeatRatio: score.turnComplexity,
      isLoop: isClosed(norm),
      shapeIsClosed: isClosed(norm),
    },
  };
}

export type { LngLat };
