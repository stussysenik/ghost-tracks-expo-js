/**
 * Fit a generated shape expression into a real bounding box.
 *
 * Pure only: a ShapeExpr is abstract geometry in 0..1 space; this maps it
 * onto a real place (a neighborhood bbox) and derives the measured grading
 * signals, producing a GhostRoute the map can draw. This is the last mile of
 * "design on the map": the generator proposes the *shape*, the neighborhood
 * gives it a *location*, this fits the two together.
 */
import type { BoundingBox, LngLat, NormalizedPoint } from '../../models/geo';
import type { GhostRoute } from '../../models/route';
import { bboxOf, normalizedToLngLat, pathLengthMeters } from '../../models/geo';
import type { ShapeExpr } from '../../models/shape';
import { exprIsClosed } from '../../models/shape';
import { compile } from './compile';
import { isClosed, scoreShape } from './eval';

export interface FitMeta {
  name: string;
  emoji: string;
  neighborhoodSlug: string;
}

/** Compile an expr to normalized points and fit them into `bbox`. */
export function fitExprToPoints(expr: ShapeExpr, bbox: BoundingBox): LngLat[] {
  const norm: NormalizedPoint[] = compile(expr);
  return norm.map((p) => normalizedToLngLat(p, bbox));
}

/**
 * Turn an abstract shape expression into a concrete, drawable route pinned to
 * `bbox`. Grading is measured from the fitted geometry — honest, never
 * rounded. The shape's *proportions* come from the expr; its *location* from
 * the bbox.
 */
export function fitExprToGhostRoute(expr: ShapeExpr, bbox: BoundingBox, meta: FitMeta): GhostRoute {
  const coordinates = fitExprToPoints(expr, bbox);
  const norm = compile(expr);
  const score = scoreShape(norm);

  return {
    idea: {
      name: meta.name,
      emoji: meta.emoji,
      category: 'creature',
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
      shapeIsClosed: exprIsClosed(expr),
    },
  };
}
